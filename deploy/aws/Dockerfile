# One image: the built React site plus the FastAPI server that serves it.
# Build from the project folder:  docker build -f deploy/aws/Dockerfile .

FROM node:24-slim AS frontend
WORKDIR /frontend
COPY frontend/package.json frontend/yarn.lock ./
RUN yarn install --frozen-lockfile
COPY frontend/ ./
# Empty = the site calls the API on whichever address it was loaded from.
ENV REACT_APP_BACKEND_URL="" GENERATE_SOURCEMAP=false
RUN yarn build

FROM python:3.15-slim
WORKDIR /app
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ ./
COPY --from=frontend /frontend/build /site
ENV FRONTEND_DIR=/site PYTHONUNBUFFERED=1
RUN useradd --create-home app
USER app
EXPOSE 8001
# One worker only: live games and who's online are kept in this process's memory.
CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8001", "--proxy-headers", "--forwarded-allow-ips", "*", "--timeout-graceful-shutdown", "10"]
