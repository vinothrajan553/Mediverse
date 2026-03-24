# ===============================
# Backend Dockerfile
# ===============================
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies (for ffmpeg + Whisper)
RUN apt-get update && apt-get install -y \
    ffmpeg curl git && \
    rm -rf /var/lib/apt/lists/*

# Copy backend files
COPY . /app/

# Install Python dependencies
RUN pip install --upgrade pip
RUN pip install -r requirements.txt

# Copy environment variables
COPY .env /app/.env

# Expose backend port
EXPOSE 8000

# Run FastAPI
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
