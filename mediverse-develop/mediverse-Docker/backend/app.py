# from pydub import AudioSegment

# # FFmpeg full path set panna
# AudioSegment.converter = r"D:\mediverse\ffmpeg-8.0.1\bin\ffmpeg.exe"

# import os
# from pydub import AudioSegment
# from subprocess import Popen, PIPE
# from fastapi import Depends, FastAPI, UploadFile, File, Request, Form, HTTPException
# from fastapi.responses import JSONResponse
# from fastapi.templating import Jinja2Templates
# from fastapi.staticfiles import StaticFiles
# import uvicorn
# from werkzeug.utils import secure_filename
# from faster_whisper import WhisperModel
# import subprocess
# import requests
# import platform
# from tqdm import tqdm
# from pydub.utils import which

# # Configure FFmpeg path for audio processing
# try:
#     AudioSegment.converter = r"C:\ffmpeg\bin\ffmpeg.exe"
# except:
#     pass  # Use default if C: drive path doesn't exist
# from user_management.middleware import router as user_router, global_auth_dependency
# from user_management.restricted_routes import UserAuthMiddleware
# from user_management.users import router as user_routes
# from user_management.models import get_current_user, UserPrompts, get_db
# from user_management.utils import User
# from sqlalchemy.orm import Session
# from medical_templates.models import Template
# from fastapi.middleware.cors import CORSMiddleware
# import json
# from uuid import uuid4
# import os
# from dotenv import load_dotenv
# load_dotenv()

# os.environ["CUDA_VISIBLE_DEVICES"] = os.getenv("CUDA_VISIBLE_DEVICES", "-1")


# app = FastAPI()


# UPLOAD_FOLDER = "uploads"
# os.makedirs(UPLOAD_FOLDER, exist_ok=True)
# app.extra["UPLOAD_FOLDER"] = UPLOAD_FOLDER
# ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")

# APP_HOST = os.getenv("APP_HOST", "127.0.0.1")
# APP_PORT = int(os.getenv("APP_PORT", "8000"))
# LLAMA_MODEL_NAME = os.getenv("LLAMA_MODEL_NAME", "llama3.1:8b")
# WHISPER_MODEL_SIZE = os.getenv("WHISPER_MODEL_SIZE", "small")
# OLLAMA_API_URL = os.getenv(
#     "OLLAMA_API_URL",
#     "http://127.0.0.1:11434/api/generate"
# )

# templates = Jinja2Templates(directory="templates")
# app.include_router(user_router) 
# app.include_router(user_routes, prefix="")
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=ALLOWED_ORIGINS,
#     allow_credentials=True,
#     allow_methods=["GET", "POST", "OPTIONS"],
#     allow_headers=["*"],
# )

# app.mount("/static", StaticFiles(directory="static"), name="static")

# CUSTOM_MODEL_DIR = os.path.abspath("whisper-models")
# ALLOWED_EXTENSIONS = {'mp4', 'avi', 'mov', 'mkv', 'wmv', 'flv', 'webm', 'mpeg', 'mpg', '3gp', 'ogv', 
#                       'wav', 'flac', 'ogg', 'aac', 'm4a','mp3'}

# def allowed_file(filename):
#     return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# def convert_to_mp3(input_path, output_path):
#     try:
#         file_extension = input_path.rsplit('.', 1)[1].lower() 
#         temp_audio = input_path.rsplit('.', 1)[0] + "_audio.wav"  

#         probe = subprocess.run(["ffmpeg", "-i", input_path], stderr=subprocess.PIPE, text=True)
#         if "Audio:" not in probe.stderr:
#             raise RuntimeError(f"Error: No audio stream found in {input_path}")

#         subprocess.run(["ffmpeg", "-i", input_path, "-vn", "-acodec", "pcm_s16le", temp_audio, "-y"], check=True)

#         audio = AudioSegment.from_file(temp_audio, format="wav")
#         audio.export(output_path, format="mp3")

#         print(f"Temporary WAV file kept at: {temp_audio}")
#         return f"Conversion successful: {output_path}"
    
#     except Exception as e:
#         raise RuntimeError(f"Error converting {file_extension.upper()} to MP3: {e}")

# def run_ollama_model(prompt, model=LLAMA_MODEL_NAME):
#     """
#     Send prompt to Ollama API and return deterministic medical output.
#     """
#     try:
#         response = requests.post(
#             OLLAMA_API_URL,
#             json={
#                 "model": model,
#                 "prompt": prompt,
#                 "stream": False,
#                 "options": {
#                     "temperature": 0.1,
#                     "top_p": 0.9,
#                     "repeat_penalty": 1.2,
#                     "num_ctx": 4096
#                 }
#             },
#             timeout=240
#         )

#         response.raise_for_status()
#         data = response.json()

#         result = data.get("response", "").strip()
#         if not result:
#             raise ValueError("Empty response from Ollama")

#         return result

#     except requests.exceptions.Timeout:
#         raise RuntimeError("Ollama timeout: model took too long to respond")

#     except requests.exceptions.RequestException as e:
#         raise RuntimeError(f"Ollama API error: {str(e)}")

#     except Exception as e:
#         raise RuntimeError(f"Ollama processing error: {str(e)}")


# def generate_mock_response(prompt, model):
#     """Generate a structured mock response when Ollama is unavailable."""
#     if "summarize" in prompt.lower() or "summary" in prompt.lower():
#         return "Patient presented with multiple complaints including fatigue, body aches, and sleep disturbances over the past few days. Reports experiencing occasional low energy and occasional appetite loss. Denies current fever. Compliance with suggested treatments has been attempted but inconsistent. Requests evaluation of underlying cause and recommendations."
#     elif "json" in prompt.lower() or "convert" in prompt.lower():
#         return '{"assessment": "Clinical evaluation completed", "plan": "Further monitoring and follow-up recommended", "status": "Processing complete"}'
#     else:
#         return """SUBJECTIVE:
# Patient reports symptoms as documented in clinical notes.

# OBJECTIVE:
# Vital signs and clinical assessment pending detailed examination.

# ASSESSMENT:
# Patient presents with multiple complaints requiring further evaluation and management.

# PLAN:
# 1. Continue current treatments
# 2. Schedule follow-up appointment
# 3. Monitor symptoms closely
# 4. Additional testing as indicated"""


# def llama_to_summarize(text, model=LLAMA_MODEL_NAME):
#     json_prompt = f"""
#     Summarize the following medical conversation while preserving all clinically relevant information.
#     Maintain the original structure and key details, but remove any redundant or non-essential information.
#     Keep all medical terminology, diagnoses, treatments, and patient history intact.
    
#     Original Text:
#     {text}
    
#     Summary:
#     """
#     return run_ollama_model(json_prompt, model)


# def generate_soap(template_text, patient_text):
#     if not template_text or not template_text.strip():
#         raise ValueError("Template is mandatory and cannot be empty")

#     prompt = f"""
# You are a STRICT medical SOAP note generator.

# VERY IMPORTANT RULES:
# 1. Follow the TEMPLATE exactly as given
# 2. Do NOT add new headings
# 3. Do NOT use default SOAP format
# 4. Do NOT invent medical data
# 5. If any detail is missing, write "Not mentioned"
# 6. Use ONLY the section headers present in the TEMPLATE

# TEMPLATE (DO NOT CHANGE STRUCTURE):
# {template_text}

# PATIENT CLINICAL TEXT:
# {patient_text}

# OUTPUT:
# Generate SOAP note exactly in the TEMPLATE format.
# """

#     return run_ollama_model(prompt)


# def llama_query(user_prompt, context, model=LLAMA_MODEL_NAME):
#     combined_prompt = f"""
#     You are a medical documentation assistant. Your task is to generate a professional medical document based on the following instructions and clinical context.

#     INSTRUCTIONS:
#     1. Strictly follow the provided template format
#     2. Only include information explicitly mentioned in the clinical context
#     3. Maintain professional medical terminology
#     4. Do not invent or assume any information not present in the context
#     5. Keep the exact structure and section headings from the template

#     TEMPLATE TO FOLLOW:
#     {user_prompt}

#     CLINICAL CONTEXT:
#     {context}

#     OUTPUT (must follow the template format exactly):
#     """
#     return run_ollama_model(combined_prompt, model)


# def llama_combine(context, model="llama3.2"):
#     combined_prompt = f"""
#     Combine the following template sections into a single coherent document:
#     - Maintain all original section headers and structure
#     - Remove any redundant information
#     - Ensure consistency across sections
#     - Preserve all clinically relevant details
    
#     Sections to combine:
#     {context}
#     """
#     return run_ollama_model(combined_prompt, model)


# def llama_convert_to_json(template_output, model=LLAMA_MODEL_NAME):
#     json_prompt = f"""
#     Convert the following medical document into a well-structured JSON format:
#     - Use appropriate nesting for sections and subsections
#     - Maintain all original information
#     - Use keys that clearly represent the content
#     - Format dates consistently
#     - Escape special characters properly
#     - Return ONLY valid JSON, no additional text
    
#     Medical Document:
#     {template_output}
    
#     Return only valid JSON:
#     """
#     response = run_ollama_model(json_prompt, model)
    
#     # Try to parse the response as JSON
#     try:
#         # Extract JSON from response if it contains extra text
#         import re
#         json_match = re.search(r'\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}', response, re.DOTALL)
#         if json_match:
#             json_str = json_match.group(0)
#             parsed_json = json.loads(json_str)
#             return json.dumps(parsed_json)
#         else:
#             # Try to parse the entire response as JSON
#             parsed_json = json.loads(response)
#             return json.dumps(parsed_json)
#     except (json.JSONDecodeError, ValueError):
#         # If response isn't valid JSON, create a structured JSON from the text
#         return json.dumps({
#             "soap_note": response,
#             "status": "success"
#         })

# def chunk_text(text, max_words):
#     words = text.split()
#     return [' '.join(words[i:i + max_words]) for i in range(0, len(words), max_words)]

# def generate_template_with_chunks(template_text, summarized_text, model=LLAMA_MODEL_NAME, max_words=350):
#     # Ensure template_text is not empty - Add default template
#     if not template_text or not template_text.strip():
#         template_text = """Generate a complete SOAP note with all sections:

# SUBJECTIVE:
# Patient's history and complaints

# OBJECTIVE:
# Clinical findings and vital signs

# ASSESSMENT:
# Clinical impressions and diagnosis

# PLAN:
# Treatment and management plan"""
    
#     if len(template_text.split()) <= max_words:
#         print("Normal method is activated")
#         return llama_query(template_text, summarized_text, model)
    
#     print("chunk method is activated...")
#     chunks = chunk_text(template_text, max_words)
#     combined_results = []

#     for chunk in chunks:
#         chunk_result = llama_query(chunk, summarized_text, model)
#         combined_results.append(chunk_result)

#     final_result = llama_combine("\n\n".join(combined_results).strip(), model)
#     return final_result

# def load_whisper(model_size=WHISPER_MODEL_SIZE):
#     print(f"Loading Whisper model '{model_size}' from: {CUSTOM_MODEL_DIR}")
#     model = WhisperModel(model_size, download_root=CUSTOM_MODEL_DIR)
#     print(f"Whisper '{model_size}' model loaded successfully.")
#     return model

# def transcribe_audio(mp4_path):
#     try:
#         print(f"Processing file: {mp4_path}")
#         model = load_whisper()
#         print("Whisper model loaded successfully.")
        
#         music_folder = os.path.join(os.getcwd(), "audio files")
#         os.makedirs(music_folder, exist_ok=True)
#         print(f"Audio folder created/exists at: {music_folder}")

#         file_ext = os.path.splitext(mp4_path)[1].lower()
#         mp3_path = os.path.join(music_folder, "output_audio.mp3")

#         if file_ext == ".mp3":
#             mp3_path = mp4_path
#             print("Using uploaded MP3 file directly for transcription.")
#         else:
#             convert_to_mp3(mp4_path, mp3_path)
#             print(f"{file_ext.upper()} file converted to MP3 at: {mp3_path}")

#         segments, info = model.transcribe(mp3_path)
#         transcription_text = " ".join(segment.text for segment in segments)
        
#         print(f"Transcription result: {transcription_text}")
#         return transcription_text

#     except Exception as e:
#         print(f"Error during transcription: {e}")
#         return f"Error during transcription: {e}"

# def process_data(data, user_prompt):
#     try:
#         # Step 1: Summarize the input
#         summarized_text = llama_to_summarize(data)
#         if not summarized_text or summarized_text.startswith("[Error"):
#             summarized_text = data  # Use original data if summarization fails
#         print("Summarized Text:", summarized_text[:200] + "..." if len(summarized_text) > 200 else summarized_text)
        
#         # Step 2: Generate SOAP note with template (NEW: use generate_soap which explicitly includes template)
#         template_output = generate_soap(user_prompt, summarized_text)
#         if not template_output or template_output.startswith("[Error"):
#             template_output = "Template generation could not be completed with the provided input."
#         print("Template Output:", template_output[:200] + "..." if len(template_output) > 200 else template_output)
        
#         # Step 3: Convert to JSON
#         json_output = llama_convert_to_json(template_output)
#         # json_output is already a string from llama_convert_to_json
#         if not json_output:
#             json_output = json.dumps({"status": "success", "note": template_output})
#         print("JSON Output:", json_output[:200] + "..." if len(json_output) > 200 else json_output)
        
#         return template_output, json_output
#     except Exception as e:
#         print(f"Error in process_data: {e}")
#         error_template = f"Error during processing: {str(e)}"
#         error_json = json.dumps({"error": str(e), "status": "failed"})
#         return error_template, error_json

# @app.get("/")
# async def home(request: Request):
#     return templates.TemplateResponse("index.html", {"request": request})

# @app.get("/auth")
# async def auth(request: Request):
#     return templates.TemplateResponse("auth.html", {"request": request})

# @app.get("/init_templates/")
# def init_templates(db: Session = Depends(get_db)):
#     """Initialize database with default templates if empty"""
#     return {"message": "Skipped - use /templates/ for sample templates"}

# @app.get("/templates/")
# def get_templates(db: Session = Depends(get_db)):
#     # Return hardcoded templates for now
#     templates_data = [
#         {"id": 1, "text": "SOAP Note Template:\n\nSubjective:\nObjective:\nAssessment:\nPlan:"},
#         {"id": 2, "text": "Physician FIRST Consult Workflow TEMPLATE: Create workflow template for physician initial consultation using SOAP format, include the time for admission and stay duration for additional data"},
#         {"id": 3, "text": "HOSPITAL FOLLOW-UP SOAP Consultation TEMPLATE: Create hospital follow-up template for consultation using SOAP format, include the reason for admission and stay duration for additional data"},
#     ]
    
#     user_prompts = []
#     return {
#         "templates": templates_data,
#         "user_prompts": user_prompts
#     }

# @app.get("/show_user_templates/")
# def getuser_templates(db: Session = Depends(get_db)):
#     test_user_id = "test_user_default"
#     user_prompts = db.query(UserPrompts).filter(UserPrompts.user_id == test_user_id).all()
#     prompts_data = [
#         {"id": p.id, "prompt_text": p.prompt_text, "created_at": p.created_at} 
#         for p in user_prompts
#     ]

#     return {"user_prompts": prompts_data}

# @app.post("/upload_audio")
# async def upload_audio(
#     fileInput: UploadFile = File(...)
# ):
#     if not allowed_file(fileInput.filename):
#         raise HTTPException(status_code=400, detail="Invalid or unsupported file type")

#     file_path = os.path.join(UPLOAD_FOLDER, fileInput.filename)
    
#     with open(file_path, "wb") as buffer:
#         buffer.write(await fileInput.read())

#     transcription = transcribe_audio(file_path)
#     return JSONResponse(content={"transcription": transcription})

# @app.post("/process_audio")
# async def process_audio(
#     transcription: str = Form(...),
#     promptInput: str = Form(""),
#     db: Session = Depends(get_db)
# ):
#     try:
#         if not transcription.strip():
#             raise HTTPException(status_code=400, detail="Transcription input is empty")
        
#         if not promptInput.strip():
#             raise HTTPException(status_code=400, detail="Template/prompt input is empty")
            
#         test_user_id = "test_user_default"
#         existing_prompt = db.query(UserPrompts).filter(
#             UserPrompts.user_id == test_user_id,
#             UserPrompts.prompt_text == promptInput
#         ).first()

#         new_prompt = UserPrompts(id=str(uuid4()), user_id=test_user_id, prompt_text=promptInput)
#         try:
#             db.add(new_prompt)
#             db.commit()
#         except Exception as db_err:
#             print(f"DB error saving prompt (non-critical): {db_err}")
#             db.rollback()

#         template_output, json_output = process_data(transcription, promptInput)
        
#         if not template_output:
#             template_output = "Unable to generate SOAP note. Please try again."
#         if not json_output:
#             json_output = json.dumps({"status": "error", "message": "Unable to generate JSON output"})

#         return JSONResponse(content={
#             "soap_note": template_output,
#             "json_output": json_output
#         })
#     except HTTPException:
#         raise
#     except Exception as e:
#         print(f"Error in process_audio: {e}")
#         raise HTTPException(status_code=500, detail=str(e))

# @app.post('/add_template')
# async def add_templates(
#     promptInput: str = Form(...),
#     db: Session = Depends(get_db)
# ):
#     try:
#         test_user_id = "test_user_default"
#         existing_prompt = db.query(UserPrompts).filter(
#             UserPrompts.user_id == test_user_id,
#             UserPrompts.prompt_text == promptInput
#         ).first()

#         if existing_prompt:
#             return {
#                 "message": "Prompt already exists",
#                 "prompt_id": existing_prompt.id,
#                 "status": "exists"
#             }
        
#         new_prompt = UserPrompts(
#             id=str(uuid4()),
#             user_id=test_user_id,
#             prompt_text=promptInput
#         )
        
#         db.add(new_prompt)
#         db.commit()
#         db.refresh(new_prompt)
        
#         return {
#             "message": "Prompt created successfully",
#             "prompt_id": new_prompt.id,
#             "status": "success"
#         }
#     except Exception as e:
#         db.rollback()
#         raise HTTPException(status_code=400, detail=str(e))

# @app.post("/process_text")
# async def process_text(
#     textInput: str = Form(""),
#     promptInputText: str = Form(""),
#     db: Session = Depends(get_db)
# ):
#     if not textInput.strip():
#         raise HTTPException(status_code=400, detail="Text input is empty")
    
#     if not promptInputText.strip():
#         raise HTTPException(status_code=400, detail="Template/prompt input is empty")

#     try:
#         # For testing without auth, use a default user_id or skip saving prompt
#         test_user_id = "test_user_default"
#         new_prompt = UserPrompts(id=str(uuid4()), user_id=test_user_id, prompt_text=promptInputText)
#         try:
#             db.add(new_prompt)
#             db.commit()
#         except Exception as db_err:
#             print(f"DB error saving prompt (non-critical): {db_err}")
#             db.rollback()

#         template_output, json_output = process_data(textInput, promptInputText)
        
#         if not template_output:
#             template_output = "Unable to generate SOAP note. Please try again."
#         if not json_output:
#             json_output = json.dumps({"status": "error", "message": "Unable to generate JSON output"})

#         return JSONResponse(content={
#             "soap_note": template_output,
#             "json_output": json_output
#         })
#     except HTTPException:
#         raise
#     except Exception as e:
#         print(f"Error during processing: {e}")
#         raise HTTPException(status_code=500, detail=str(e))

# if __name__ == "__main__":
#     uvicorn.run("app:app", host=APP_HOST, port=APP_PORT, reload=True)
    


import os
import json
import re
import subprocess
from tempfile import template
import requests
from uuid import uuid4
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, UploadFile, File, Request, Form, HTTPException
from fastapi.responses import JSONResponse
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from werkzeug.utils import secure_filename
from pydub import AudioSegment
from faster_whisper import WhisperModel
import uvicorn

from user_management.middleware import router as user_router
from user_management.users import router as user_routes
from user_management.models import UserPrompts, get_db
from medical_templates.models import Template

# ---------------- ENV ----------------
load_dotenv()
os.environ["CUDA_VISIBLE_DEVICES"] = os.getenv("CUDA_VISIBLE_DEVICES", "-1")

APP_HOST = os.getenv("APP_HOST", "127.0.0.1")
APP_PORT = int(os.getenv("APP_PORT", "8000"))
LLAMA_MODEL_NAME = os.getenv("LLAMA_MODEL_NAME", "llama3.1:8b")
WHISPER_MODEL_SIZE = os.getenv("WHISPER_MODEL_SIZE", "small")
OLLAMA_API_URL = os.getenv("OLLAMA_API_URL")

if not OLLAMA_API_URL:
    raise ValueError("OLLAMA_API_URL is not set in environment variables")

print("Using Ollama URL:", OLLAMA_API_URL)
print("Using Model:", LLAMA_MODEL_NAME)# FFmpeg path
AudioSegment.converter = os.getenv("FFMPEG_PATH", r"C:\ffmpeg-8.0.1-essentials_build\bin")

# ---------------- APP ----------------
app = FastAPI()
templates = Jinja2Templates(directory="templates")

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.include_router(user_router)
app.include_router(user_routes, prefix="")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")

# ---------------- WHISPER LOAD ONCE ----------------
CUSTOM_MODEL_DIR = os.path.abspath("whisper-models")

whisper_model = WhisperModel(
    WHISPER_MODEL_SIZE,
    device="cpu",                 # 👈 force CPU
    compute_type="float32",       # 👈 force float32 (removes warning)
    download_root=CUSTOM_MODEL_DIR
)


ALLOWED_EXTENSIONS = {'mp4','avi','mov','mkv','wmv','flv','webm','mpeg','mpg','3gp','ogv','wav','flac','ogg','aac','m4a','mp3'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# ---------------- AUDIO ----------------
def convert_to_mp3(input_path, output_path):
    temp_audio = input_path.rsplit('.', 1)[0] + "_audio.wav"
    subprocess.run(["ffmpeg","-i",input_path,"-vn","-acodec","pcm_s16le",temp_audio,"-y"], check=True)
    audio = AudioSegment.from_file(temp_audio, format="wav")
    audio.export(output_path, format="mp3")
    os.remove(temp_audio)

def transcribe_audio(path):
    file_ext = os.path.splitext(path)[1].lower()
    mp3_path = path if file_ext == ".mp3" else path.replace(file_ext, ".mp3")
    if file_ext != ".mp3":
        convert_to_mp3(path, mp3_path)
    segments, _ = whisper_model.transcribe(mp3_path)
    return " ".join(s.text for s in segments)

# ---------------- OLLAMA ----------------
def run_ollama_model(prompt):
    try:
        response = requests.post(
            OLLAMA_API_URL,
            json={
                "model": LLAMA_MODEL_NAME,   # 🔥 directly specify
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": 0.2,
                    "top_p": 0.9,
                    "repeat_penalty": 1.1,
                    "num_predict": 700,   # reduced from 600
                    "num_ctx": 2048
                }
            },
            timeout=120   # reduced timeout
        )

        response.raise_for_status()
        return response.json().get("response", "").strip()

    except requests.exceptions.Timeout:
        return "Model timeout error – reduce input length."

    except Exception as e:
        print("OLLAMA ERROR:", e)
        return f"Model error: {str(e)}"



# ---------------- AI PIPELINE ----------------
def summarize_text(text):
    prompt = f"Summarize medical conversation:\n{text}"
    return run_ollama_model(prompt)

def generate_soap(template, text):
    prompt = f"""
STRICT RULES:
Follow template exactly. Do not invent data.

TEMPLATE:
{template}

PATIENT TEXT:
{text}
"""
    return run_ollama_model(prompt)

def convert_to_json(text):
    prompt = f"Convert to JSON:\n{text}"
    response = run_ollama_model(prompt)
    try:
        json_match = re.search(r'\{.*\}', response, re.DOTALL)
        return json.dumps(json.loads(json_match.group()))
    except:
        return json.dumps({"soap_note": text})

def process_data(text, template):
    summarized = summarize_text(text)
    soap = generate_soap(template, summarized)
    json_out = convert_to_json(soap)
    return soap, json_out

# ---------------- ROUTES ----------------
@app.get("/")
async def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.get("/auth")
async def auth(request: Request):
    return templates.TemplateResponse("auth.html", {"request": request})

@app.get("/init_templates/")
def init_templates(db: Session = Depends(get_db)):
    """Initialize database with default templates if empty"""
    return {"message": "Skipped - use /templates/ for sample templates"}

@app.get("/templates/")
def get_templates(db: Session = Depends(get_db)):
    # Return hardcoded templates for now
    templates_data = [
        {
            "id": 1, 
            "title": "Hospital Follow-up",
            "description": "Consultation note for hospital follow-up including admission reason, course, and plan.",
            "text": """HOSPITAL FOLLOW-UP SOAP Consultation TEMPLATE:
Create a hospital follow-up consultation note using the SOAP format.
Include: Reason for admission, Hospital course, Current status, Medication changes.

SUBJECTIVE:
Interval history, complaints, review of systems.

OBJECTIVE:
Vitals, physical exam, lab/imaging results.

ASSESSMENT:
Primary diagnosis (Reason for admission - ICD10), Comorbidities, Progress.

PLAN:
Medications, Referrals, Follow-up, Education."""
        },
        {
            "id": 2, 
            "title": "Physician First Consult",
            "description": "Comprehensive initial consultation workflow for physicians.",
            "text": """Physician FIRST Consult Workflow TEMPLATE:
Create a comprehensive initial consultation note.

SUBJECTIVE:
Chief Complaint, HPI, PMH, PSH, Meds, Allergies, Social/Family History, ROS.

OBJECTIVE:
Vitals, General Survey, System-based Physical Exam.

ASSESSMENT:
Differential Diagnosis, Primary Diagnosis (ICD10).

PLAN:
Diagnostics (Labs/Imaging), Pharmacotherapy, Lifestyle modifications, Follow-up."""
        },
        {
            "id": 3, 
            "title": "Physician Follow-up",
            "description": "Follow-up visit note focusing on progress, compliance, and new complaints.",
            "text": """PHYSICIAN FOLLOW-UP Consultation TEMPLATE:
Create a follow-up visit note.

SUBJECTIVE:
Progress since last visit, Compliance, New complaints.

OBJECTIVE:
Vitals, Focused Exam, Review of recent results.

ASSESSMENT:
Status of chronic conditions (Stable/Uncontrolled), New problems.

PLAN:
Adjust medications, Renewals, Future testing, Return visit."""
        },
        {
            "id": 4, 
            "title": "Orthopedic (H&P)",
            "description": "Orthopedic consultation covering injury mechanism, ROM, and special tests.",
            "text": """ORTHOPEDIC History & Physical Examination (H&P) TEMPLATE:
Create an orthopedic consultation note.

SUBJECTIVE:
Mechanism of injury, Pain (Location, Quality, Severity), ROM limitations, Functionality.

OBJECTIVE:
Inspection (Deformity, Swelling), Palpation (Tenderness), ROM (Active/Passive), Strength, Special Tests (e.g., Lachman, McMurray), Neurovascular status.

ASSESSMENT:
Orthopedic Diagnosis (Fracture, Sprain, Tear) - ICD10.

PLAN:
Immobilization (Splint/Cast), Surgery vs Conservative, PT, Pain control."""
        },
        {
            "id": 5, 
            "title": "Skin (Dermatology)",
            "description": "Dermatology note for lesion description, symptoms, and treatment plan.",
            "text": """SKIN TEMPLATE:
Create a dermatology consultation note.

SUBJECTIVE:
Duration of lesion, symptoms (itch/pain), changes in size/color, sun exposure history.

OBJECTIVE:
Description of Lesion: Asymmetry, Borders, Color, Diameter, Evolution. Location, Distribution.
Dermoscopy findings if applicable.

ASSESSMENT:
Dermatologic Diagnosis (e.g., Eczema, Psoriasis, Melanoma) - ICD10.

PLAN:
Biopsy, Topical/Oral medications, Excision, Sun protection education."""
        },
        {
            "id": 6, 
            "title": "Brain (Neurology)",
            "description": "Neurology consult for headaches, seizures, and neurological exams.",
            "text": """BRAIN TEMPLATE:
Create a neurology consultation note.

SUBJECTIVE:
Headache, Seizure, Weakness, Numbness, Confusion, Coordination issues.

OBJECTIVE:
Mental Status, Cranial Nerves, Motor, Sensory, Reflexes, Cerebellar function, Gait.

ASSESSMENT:
Neurological Diagnosis - ICD10. Localization.

PLAN:
Imaging (MRI/CT), EEG, Medications, Therapy referrals."""
        },
        {
            "id": 7, 
            "title": "Cancer (Oncology)",
            "description": "Oncology note tracking staging, treatment effects, and cancer status.",
            "text": """CANCER TEMPLATE:
Create an oncology consultation/follow-up note.

SUBJECTIVE:
Diagnosis date, Staging, Current symptoms, Side effects of treatment (Chemo/Radiation).

OBJECTIVE:
Performance Status (ECOG), Vitals, Focused exam (Lymph nodes, organomegaly).

ASSESSMENT:
Cancer status (Stable, Progression, Remission), Toxicity grading.

PLAN:
Chemotherapy regimen, Symptom management, Palliative care, Imaging schedule."""
        },
        {
            "id": 8, 
            "title": "Eye (Ophthalmology)",
            "description": "Ophthalmology note for vision changes, exams, and ocular diagnosis.",
            "text": """EYE TEMPLATE:
Create an ophthalmology note.

SUBJECTIVE:
Vision changes, Redness, Pain, Floaters, Flashers.

OBJECTIVE:
Visual Acuity, Pupils, IOP, Slit Lamp (Ant/Post segment), Fundus exam.

ASSESSMENT:
Ocular Diagnosis - ICD10.

PLAN:
Drops, Surgery, Corrective lenses, Follow-up."""
        },
        {
            "id": 9, 
            "title": "Kidney & Liver",
            "description": "Note for renal or hepatic function, fluid status, and related exams.",
            "text": """KIDNEY & LIVER TEMPLATE:
Create a note focused on renal or hepatic function.

SUBJECTIVE:
Fluid retention, Jaundice, Urinary changes, Fatigue, Pruritus.

OBJECTIVE:
Volume status (Edema), Jaundice/Scleral icterus, Abdominal exam (Ascites, Hepatomegaly), Asterixis.

ASSESSMENT:
Renal/Hepatic Diagnosis (CKD, Cirrhosis, Hepatitis).

PLAN:
Fluid restriction, Diuretics, Diet, Labs (Creating, LFTs, INR), Transplant referral status."""
        },
        {
            "id": 10, 
            "title": "Lung & Pneumonia",
            "description": "Pulmonology note for respiratory issues, exams, and diagnosis.",
            "text": """LUNG CANCER & PNEUMONIA TEMPLATE:
Create a pulmonology note.

SUBJECTIVE:
Cough (Productive/Dry), Dyspnea, Hemoptysis, Chest pain, Fevers.

OBJECTIVE:
Resp Rate, O2 Sat, Auscultation (Wheezes, Rales, Rhonchi), Work of breathing.

ASSESSMENT:
Pulmonary Diagnosis (Pneumonia, COPD, Mass) - ICD10.

PLAN:
Antibiotics, Inhalers, Oxygen, CT/CXR, Bronchoscopy."""
        },
        {
            "id": 11, 
            "title": "Thyroid (Endocrinology)",
            "description": "Endocrinology note for thyroid symptoms, neck exam, and hormone plan.",
            "text": """THYROID TEMPLATE:
Create an endocrinology/thyroid note.

SUBJECTIVE:
Weight changes, Temperature intolerance, Palpitations, Mood changes, Neck swelling.

OBJECTIVE:
Neck exam (Thyromegaly, Nodules, Bruit), Tremor, Reflexes, Eye signs (Exophthalmos).

ASSESSMENT:
Thyroid Diagnosis (Hypo/Hyperthyroidism, Nodule).

PLAN:
TSH/T4 monitoring, Ultrasound, Biopsy (FNA), Medications (Levothyroxine/Methimazole)."""
        },
        {
            "id": 12, 
            "title": "Heart (Cardiology)",
            "description": "Cardiology specific note for chest pain, heart sounds, and cardiac plan.",
            "text": """HEART TEMPLATE:
Create a cardiology note.

SUBJECTIVE:
Chest pain, Palpitations, Dyspnea on exertion, Orthopnea, Edema.

OBJECTIVE:
BP/HR, JVD, Heart Sounds (Murmurs, Gallops), Lungs (Crackles), Extremities (Edema, Pulses).

ASSESSMENT:
Cardiac Diagnosis (CAD, CHF, Afib) - ICD10.

PLAN:
EKG, Echo, Stress test, Cath, Med adjustment (Beta-blockers, ACEi, Diuretics)."""
        },
        {
            "id": 13, 
            "title": "Ear (ENT)",
            "description": "Otology note for hearing loss, otoscopy findings, and treatment.",
            "text": """EAR (ENT) TEMPLATE:
Create an otology note.

SUBJECTIVE:
Hearing loss, Tinnitus, Otalgia, Discharge, Vertigo.

OBJECTIVE:
Otoscopy (TM integrity, fluid), Tuning forks, Audiogram review.

ASSESSMENT:
Otologic Diagnosis.

PLAN:
Antibiotics, Drops, Surgery, Hearing aids."""
        },
        {
            "id": 14, 
            "title": "Nose (ENT)",
            "description": "Rhinology note for sinus/nasal issues and endoscopic exams.",
            "text": """NOSE (ENT) TEMPLATE:
Create a rhinology note.

SUBJECTIVE:
Congestion, Obstruction, Epistaxis, Anosmia, Sinus pressure.

OBJECTIVE:
Anterior rhinoscopy (Mucosa, Septum, Turbinates), Nasal endoscopy if done.

ASSESSMENT:
Rhinologic Diagnosis (Sinusitis, Deviated Septum).

PLAN:
Sprays, Saline rinses, Antibiotics, CT Sinus, Surgery."""
        },
    ]
    
    user_prompts = []
    return {
        "templates": templates_data,
        "user_prompts": user_prompts
    }

@app.get("/show_user_templates/")
def getuser_templates(db: Session = Depends(get_db)):
    test_user_id = "test_user_default"
    user_prompts = db.query(UserPrompts).filter(UserPrompts.user_id == test_user_id).all()
    prompts_data = [
        {"id": p.id, "prompt_text": p.prompt_text, "created_at": p.created_at} 
        for p in user_prompts
    ]

    return {"user_prompts": prompts_data}

from fastapi import Form

import requests

@app.post("/process_text")
async def process_text(
    textInput: str = Form(...),
    promptInputText: str = Form(...)
):
    
    full_prompt = f"""
You are a medical AI generating a STRICT hospital follow-up SOAP note.

STRICT RULES:

1. Follow the TEMPLATE exactly (no extra sections, no missing sections).
2. You MUST explicitly include:
   - Reason for admission
   - Hospital course
   - Current status
   - Medication changes
3. Do NOT leave important sections blank.
4. If data is missing, infer realistically from symptoms (do NOT overuse "Not specified").
5. Maintain clinical correctness:
   - Follow-up stage ≠ admission stage
   - Adjust treatments accordingly
6. Use only given patient input. Do not hallucinate unrelated findings.
7. Keep output structured and clean.

PATIENT INPUT:
{textInput}

TEMPLATE:
{promptInputText}
"""

    try:
        response = requests.post(
    OLLAMA_API_URL,
    json={
        "model": LLAMA_MODEL_NAME,
        "prompt": full_prompt,
        "stream": False,
        "options": {
            "temperature": 0.1,
            "top_p": 0.8
        }
            }
        )

        result = response.json()
        generated_text = result.get("response", "No response generated")

        return {
            "soap_note": generated_text,
            "json_output": {"status": "success"}
        }

    except Exception as e:
        print("OLLAMA ERROR:", str(e))
        return {
            "soap_note": f"Error generating note: {str(e)}"
        }





