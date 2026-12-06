import os
from dotenv import load_dotenv

load_dotenv()

MODE = os.environ.get("LLM_MODE", "tiruan")
BASE = os.environ.get("LLM_BASE_URL", "http://localhost:11434/v1")
MODEL = os.environ.get("LLM_MODEL", "llama3.2")
KUNCI = os.environ.get("LLM_API_KEY", "")


# TODO 1: Lengkapi fungsi async tanya_llm(sistem: str, isi: str) -> str
async def tanya_llm(sistem: str, isi: str) -> str:
    raise NotImplementedError("TODO 1 belum dikerjakan")
