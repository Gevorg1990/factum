FROM python:3.11-slim-bookworm

ARG TORCH_INDEX=https://download.pytorch.org/whl/cpu
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg libsndfile1 sox \
    && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir --index-url "${TORCH_INDEX}" torch==2.8.0 torchaudio==2.8.0 \
    && pip install --no-cache-dir qwen-tts==0.1.1 'fastapi>=0.115,<1' 'uvicorn>=0.34,<1'

WORKDIR /app
COPY sonabo_server.py sonabo_qwen.py ./
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 \
    PYTHONPATH=/model SONABO_MODEL_DIR=/model SONABO_DEVICE=cpu SONABO_HOSTED=1 \
    SONABO_MALE_WAV=/voices/male.wav SONABO_FEMALE_WAV=/voices/female.wav
USER 65532:65532
EXPOSE 8766
CMD ["uvicorn", "sonabo_server:app", "--host", "0.0.0.0", "--port", "8766", "--no-access-log"]
