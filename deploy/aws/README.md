# Deploying to AWS

Everything runs in one container that serves both the website and the API:

```
Players ──HTTPS──▶ Load balancer ──▶ one Fargate container ──▶ MongoDB Atlas (database)
                                     (React site + FastAPI)  └▶ Tigris (avatars and photos)
```

- **`template.yaml`** describes all the AWS pieces, **`Dockerfile`** builds the container, and **`deploy.sh`** runs it all.
- **Only ever one copy of the container runs.** Live games are kept in the server's memory, so two players on different copies couldn't play each other. A deploy or restart ends any live online games.
- **This replaces the older PDF guide.** That guide used App Runner, which is closed to new AWS customers, and CloudFront, which this setup doesn't need.
- **Rough cost:** about $45 a month before tax. That is an estimate: the container is about $15, the load balancer about $18, public IP addresses about $11, and secrets and DNS about $1. Set a budget alert in AWS Billing.

Commands below run from the project folder. The region is London (`eu-west-2`); to use another, run `export AWS_REGION=...` first and use the same one throughout.

## 1. Get your computer ready

1. In the AWS console, create an admin user in IAM with an access key. Don't use the root account.
2. Install Docker Desktop and the AWS CLI (`brew install awscli`), and start Docker.
3. Run `aws configure` in your own terminal and paste in the access key. Never commit it or share it.
4. Run `aws sts get-caller-identity`. **Success looks like** your account number.

## 2. Move the database to MongoDB Atlas

1. Create an Atlas cluster on AWS in the same region, with a database user that has a long random password.
2. Under **Network Access**, allow `0.0.0.0/0`. The container's address changes on every deploy, so the password is what protects the database.
3. Copy the data, using the old host's `MONGO_URL` and its database name:

```bash
mongodump --uri="<OLD_MONGO_URL>" --db=<OLD_DB_NAME> --out=./mongo-backup
```

```bash
mongorestore --uri="<ATLAS_URL>" --nsFrom='<OLD_DB_NAME>.*' --nsTo='snakes_ladders_world.*' ./mongo-backup
```

Delete `mongo-backup` afterwards: it contains players' personal data and must not be committed.

## 3. Get an HTTPS certificate

```bash
aws acm request-certificate --region eu-west-2 --domain-name snakesandladders.world --subject-alternative-names www.snakesandladders.world --validation-method DNS
```

Open **Certificate Manager** in the AWS console. It shows two CNAME records. Add both at 123 Reg (**Manage DNS → Advanced DNS**) and leave them there. If 123 Reg adds the domain to the name by itself, leave `.snakesandladders.world` off the end. **Success looks like** the certificate's status changing to *Issued*.

## 4. Fill in the settings

```bash
cp deploy/aws/settings.example.json deploy/aws/settings.secret.json
```

Fill in `settings.secret.json`. Git ignores this file. Only `MONGO_URL` is required; a blank value switches that feature off.

| Setting | What it's for |
|---|---|
| `MONGO_URL` | The Atlas connection string |
| `TIGRIS_*` | Avatars and photos. Use the keys and bucket you already have, so existing files stay put |
| `GOOGLE_CLIENT_*` | Google sign-in. The setup steps are in the main README |
| `RESEND_API_KEY`, `SENDER_EMAIL` | Magic links and password resets. There is no backup email service, so these must work |
| `GEMINI_API_KEY` | The history helper. Get a key from Google AI Studio |
| `YOUTUBE_API_KEY` | Video titles on the admin page |

```bash
./deploy/aws/deploy.sh settings
```

After changing a setting, run this again and then deploy again.

## 5. Deploy and test

```bash
./deploy/aws/deploy.sh deploy
```

This doesn't touch the live site. To try the AWS copy first, find the load balancer's address:

```bash
dig +short <LOAD_BALANCER_DNS>
```

Add a line to `/etc/hosts` on your own computer with one of those IP addresses: `<IP> snakesandladders.world`. Your browser now opens the AWS copy while everyone else still gets the old site. Check:

- `https://snakesandladders.world/api/integrations/status` shows each feature you expect
- a magic-link email arrives, and Google sign-in works
- an avatar that was uploaded before the move still shows
- an online match works between two browsers

Remove the `/etc/hosts` line afterwards.

## 6. Go live

A bare domain can't use a CNAME, and load balancers don't have fixed IP addresses. So the domain stays registered at 123 Reg, but Route 53 answers for it.

1. In Route 53, create a **public hosted zone** for `snakesandladders.world`.
2. Copy **every** record from 123 Reg into it: the current website records, email (MX, SPF, DKIM), Resend, and the two certificate records. Anything you miss stops working after the next step.
3. If DNSSEC is on at 123 Reg, turn it off and wait a day.
4. At 123 Reg, change the nameservers to the four that Route 53 lists. Nothing should visibly change, because the records are the same. Allow up to 48 hours.
5. Copy the database again (step 2, adding `--drop` to `mongorestore`) so nothing played since the first copy is lost. **`--drop` replaces what's in Atlas**, so only do this before go-live.
6. Switch over. The script prints the current records and asks before changing anything:

```bash
./deploy/aws/deploy.sh dns
```

**To go back:** put the old website records back in Route 53. Keep the old host running for a week or two, but remember that anything played on AWS won't be in the old database.

## Day to day

- **Release a change:** `./deploy/aws/deploy.sh deploy`. If the new version won't start, AWS goes back to the previous one.
- **Logs:** CloudWatch → Log groups → the one starting `snakes-ladders-LogGroup`. They are kept for 30 days.
- **Backups:** Atlas's free tier has none. Run `mongodump` regularly or use a paid tier.
- **Remove everything:** delete the `snakes-ladders` stack in CloudFormation, then the ECR repository and the secret.
