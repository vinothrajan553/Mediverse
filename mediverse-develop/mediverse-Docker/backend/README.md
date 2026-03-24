# 📄 MediVerse 


## 📌 Overview


This project is an **AI-powered audio transcription and medical documentation generation web application**, designed to process clinical recordings and medical consultations. It leverages **speech-to-text (Whisper)** model to transcribe conversations, summarize medical content, and automatically generate structured and customized **template-based outputs**.

Built using **Flask**, this application provides a user-friendly interface for uploading audio files or entering text directly. It supports both audio transcription and direct text processing to create medical summaries, **SOAP notes** (Subjective, Objective, Assessment, Plan), and **template-driven outputs** tailored to specific healthcare workflows.

The app also integrates **Faster Whisper** for efficient transcription, and **Ollama** to handle advanced summarization, template generation, and output formatting using **LLaMA** models.

--- 

## 📂 Project Structure

```
├── app.py                   # Main Flask application
├── templates/
│   └── index.html            # Basic frontend UI (file upload & text input forms)
├── uploads/                  # Folder to store uploaded files(eg: MP4)
├── audio files/               # Folder to store converted MP3 files
├── whisper-models/            # Folder to store Whisper models
├── requirements.txt           # List of dependencies
└── README.md                  # You are here!
```

---

## 🔧 Installation Guide

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

### Clone the Repository

```bash
git clone https://code.zeeyes.com/ai-and-python/healthcare/mediverse.git
cd mediverse
```

---

### Create a Virtual Environment (Recommended)

#### Windows
```bash
python -m venv venv
venv\Scripts\activate
```

#### Linux/macOS
```bash
python3 -m venv venv
source venv/bin/activate
```

---

### Install Requirements

```bash
pip install -r requirements.txt
```
---


## Install Platform-Specific Dependencies

### FFmpeg Installation (Required for Audio Processing)

#### Windows
1. Download from: https://ffmpeg.org/download.html
2. Add the `ffmpeg/bin` folder to **System PATH**.
3. Confirm installation with:
```bash
ffmpeg -version
```
#### Linux (Debian/Ubuntu)
```bash
sudo apt update
sudo apt install ffmpeg
```

#### macOS (Homebrew)
```bash
brew install ffmpeg
```
---

## Running the Application

### Step 1: Install and Start Ollama (for LLaMA 3.2 Integration)

This application relies on **Ollama** to run the **LLaMA 3.2** model. Follow the steps below to install Ollama based on your operating system.

---

### Install Ollama

| Operating System | Installation Instructions |
|------------------|----------------------------|
| **Windows** | [Download for Windows](https://ollama.com/download/windows) |
| **Linux** | [Download for Linux](https://ollama.com/download/linux) or use: <br>```curl -fsSL https://ollama.com/install.sh | sh``` |
| **macOS** | [Download for macOS](https://ollama.com/download) or install via Homebrew: <br>```brew install ollama``` |

---

### ▶️ Start Ollama Service

Once installed, start the Ollama service by running:

```bash
ollama serve
```

### Step 2: Start Flask Application

```bash
python app.py
```

- Access the app in your browser at: [http://localhost:5000](http://localhost:5000)

---

## Using the Application

### 📂 Audio File Processing
1. Upload a medical consultation audio file (MP4, AVI, MOV).
2. Enter a **prompt** or **select templates** for the type of template output you need.
3. Click **Submit**.
4. Receive:
   - Transcription
   - SOAP Note (Subjective, Objective, Assessment, Plan)
   - Template Output (custom template based on your prompt)
   - JSON Output (structured format)

---


### ✍️ Text Processing
1. Enter your medical text directly.
2. Enter a **prompt** or **select templates** for the type of template output you need.
3. Click **Submit**.
4. Receive:
   - SOAP Note (Subjective, Objective, Assessment, Plan)
   - Template Output (custom template based on your prompt)
   - JSON Output (structured format)

---


## Example Prompt
```
Generate a SOAP note for a patient with symptoms of chronic headache and dizziness.
```

---


## Troubleshooting

| Problem | Solution |
|---|---|
| FFmpeg not found | Ensure FFmpeg is installed and in PATH |
| Ollama error | Start Ollama (`ollama serve`) and check LLaMA model is downloaded |
| Port already in use | Change port in `app.py`: `app.run(port=5001)` |


##  Supported Models

This application leverages multiple state-of-the-art models for transcription and template generation:

### Speech-to-Text (Transcription)
- **Faster Whisper**: Optimized version of OpenAI's Whisper for efficient and accurate audio transcription.
    - [Faster Whisper GitHub](https://github.com/guillaumekln/faster-whisper)

---

### Text Summarization & Note Generation


- **LLaMA 3.2 (via Ollama)**: Pre-trained transformer model for text summarization, used to convert raw transcripts into concise summaries.
    - [LLaMA on Ollama](https://ollama.com/library/llama3.2)
- **LLaMA 3.2 (via Ollama)**: Used for  context understanding, and generating structured SOAP notes or customizable medical templates.
    - [LLaMA on Ollama](https://ollama.com/library/llama3.2)


---


## Quick Summary

| Task | Command |
|---|---|
| Clone repo | `git clone <repo>` |
| Setup virtualenv | `python -m venv venv` |
| Activate (Windows) | `venv\Scripts\activate` |
| Activate (Linux/macOS) | `source venv/bin/activate` |
| Install requirements | `pip install -r requirements.txt` |
| Run Flask app | `python app.py` |
| Access | [http://localhost:5000](http://localhost:5000) |


## Acknowledgments

This project leverages powerful open-source tools and models, including **Whisper**, **LLaMA**.  

Special thanks to the teams behind **OpenAI**, **Meta**, and **Ollama** for their contributions to advancing AI research and making these technologies accessible.