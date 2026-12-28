import asyncio
import os
import re
import sys
import uuid

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv()

from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent  # noqa: E402
import server  # noqa: E402

OUT_DIR = server.SNAKE_PHOTO_DIR

PROMPTS = {
    "Egyptian Cobra": "A realistic wildlife photograph of an Egyptian cobra with its hood spread, golden-brown scales, on desert sand at golden hour. Sharp focus, natural light, no text, no people.",
    "Horned Viper": "A realistic wildlife photograph of a horned viper with small horn-like scales above its eyes, sandy-orange skin with darker spots, half-buried in desert sand. Sharp focus, natural light, no text, no people.",
    "Japanese Rat Snake": "A realistic wildlife photograph of a Japanese rat snake, slender olive-green body, climbing on a mossy stone near a Japanese temple garden. Sharp focus, natural light, no text, no people.",
    "Tiger Keelback": "A realistic wildlife photograph of a tiger keelback snake with olive and orange tiger-like bands, near a forest stream in Japan. Sharp focus, natural light, no text, no people.",
    "Green Anaconda": "A realistic wildlife photograph of a green anaconda, very thick dark-green body with black spots, partly submerged in an Amazon river at the surface. Sharp focus, natural light, no text, no people.",
    "Rainbow Boa": "A realistic wildlife photograph of a rainbow boa with iridescent rainbow-shimmering brown scales, coiled on a rainforest branch at night. Sharp focus, no text, no people.",
    "Common European Adder": "A realistic wildlife photograph of a common European adder, grey-brown body with a dark zigzag stripe down its back, on a mossy forest floor. Sharp focus, natural light, no text, no people.",
    "Grass Snake": "A realistic wildlife photograph of a grass snake, olive-green with a bright yellow collar behind its head, beside a cool garden pond. Sharp focus, natural light, no text, no people.",
    "California Kingsnake": "A realistic wildlife photograph of a California kingsnake with bold black and white bands, coiled on a rock in the desert southwest. Sharp focus, natural light, no text, no people.",
    "Corn Snake": "A realistic wildlife photograph of a corn snake, bright orange-red with red saddle blotches, on barn wood. Sharp focus, natural light, no text, no people.",
    "African Rock Python": "A realistic wildlife photograph of an African rock python, very large thick body with brown and tan diamond blotches, on a savanna rock at sunset. Sharp focus, no text, no people.",
    "Black Mamba": "A realistic wildlife photograph of a black mamba, sleek grey-brown body, head raised alert in an African savanna bush. Sharp focus, natural light, no text, no people.",
    "Boomslang": "A realistic wildlife photograph of a boomslang, vivid bright-green slender body with huge eyes, on a tree branch in Africa. Sharp focus, natural light, no text, no people.",
    "Yellow-bellied Sea Snake": "A realistic wildlife photograph of a yellow-bellied sea snake, black back and bright yellow belly, swimming on the surface of a blue tropical ocean. Sharp focus, no text, no people.",
    "Banded Sea Krait": "A realistic wildlife photograph of a banded sea krait with bold blue-grey and black bands like a lighthouse, swimming over a coral reef. Sharp focus, underwater light, no text, no people.",
    "Common Garter Snake": "A realistic wildlife photograph of a common garter snake, dark body with three pale yellow stripes, in green garden grass. Sharp focus, natural light, no text, no people.",
    "Common European Viper": "A realistic wildlife photograph of a common European viper, stocky grey-olive body with a dark zigzag, basking on a forest path. Sharp focus, natural light, no text, no people.",
    "Green Tree Python": "A realistic wildlife photograph of a green tree python, vivid emerald green, coiled in neat loops over a rainforest branch. Sharp focus, natural light, no text, no people.",
    "Rattlesnake": "A realistic wildlife photograph of a rattlesnake with diamond blotches and its banded rattle raised, in desert scrub at dusk. Sharp focus, natural light, no text, no people.",
}


async def generate_one(name: str, slug: str, prompt: str) -> bool:
    for ext in ("png", "jpg", "jpeg"):
        if (OUT_DIR / f"{slug}.{ext}").exists():
            print(f"SKIP {name} (already exists)")
            return True
    chat = (
        LlmChat(
            api_key=os.environ["EMERGENT_LLM_KEY"],
            session_id=str(uuid.uuid4()),
            system_message="You are an image generation assistant. Generate one realistic wildlife photograph exactly as described.",
        )
        .with_model("gemini", "gemini-3.1-flash-image-preview")
        .with_params(modalities=["image", "text"])
    )
    try:
        text, images = await chat.send_message_multimodal_response(UserMessage(text=prompt))
    except Exception as exc:
        print(f"FAIL {name}: {type(exc).__name__}")
        return False
    if not images:
        print(f"FAIL {name}: no image returned ({(text or '')[:80]})")
        return False
    img = images[0]
    ext = "png" if img.get("mime_type", "").endswith("png") else "jpg"
    import base64
    with open(OUT_DIR / f"{slug}.{ext}", "wb") as f:
        f.write(base64.b64decode(img["data"]))
    print(f"OK   {name} -> {slug}.{ext}")
    return True


async def main():
    names = sys.argv[1:]
    todo = [(n, s) for n, s in server.SNAKE_PHOTO_SLUGS.items() if not names or n in names]
    for name, slug in todo:  # sequential: one in-flight request at a time
        await generate_one(name, slug, PROMPTS[name])
        await asyncio.sleep(2)
    print("DONE")


if __name__ == "__main__":
    asyncio.run(main())
