

import CloseIcon from '@mui/icons-material/Close';
import React, { useState, useRef, useEffect } from 'react';
import {
    keyframes, Box, Button, Tabs, Tab, Typography, Paper, TextField, CircularProgress, IconButton, Modal, Fade, Grid, Card, CardContent, CardActions, InputAdornment, Alert, Container, Select, MenuItem
} from '@mui/material';
import MicIcon from '@mui/icons-material/Mic';
import StopIcon from '@mui/icons-material/Stop';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import Replay10Icon from '@mui/icons-material/Replay10';
import Forward10Icon from '@mui/icons-material/Forward10';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import AddIcon from '@mui/icons-material/Add';

import logo from '/assets/medilogo.png';
import audioVisualizerImage from '/assets/audio_visualizer.png';

const rotate = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const FullPageLoader = () => (
    <Box
        sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            zIndex: 9999,
        }}
    >
        <Box display="flex" flexDirection="column" alignItems="center">
            <Box
                sx={{
                    position: 'relative',
                    width: 64,
                    height: 64,
                    animation: `${rotate} 1.2s linear infinite`,
                }}
            >
                {[...Array(8)].map((_, i) => {
                    const angle = (i * 45 * Math.PI) / 180;
                    const radius = 24;
                    const x = radius * Math.cos(angle);
                    const y = radius * Math.sin(angle);
                    return (
                        <Box
                            key={i}
                            sx={{
                                width: 10,
                                height: 10,
                                borderRadius: '50%',
                                backgroundColor: '#555',
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: `translate(${x}px, ${y}px)`,
                            }}
                        />
                    );
                })}
            </Box>
            <Typography
                variant="h6"
                sx={{
                    marginTop: 2,
                    fontWeight: 500,
                    color: '#222',
                }}
            >
                Generating
            </Typography>
        </Box>
    </Box>
);

const modalStyle = {
    position: 'absolute',
    transform: 'translate(-50%, -50%)',
    width: 600,
    bgcolor: 'background.paper',
    borderRadius: 2,
    boxShadow: 24,
    top: '50%',
    left: '50%',
    p: 4,
    outline: 'none',
};

// Interfaces
interface Template {
    id: string;
    text?: string;
    prompt_text?: string;
    description?: string;
    // user prompts might have different fields, unify if possible
    [key: string]: any;
}

interface GeneratedNote {
    input_text: string;
    soap_note: string;
    json_output: string;
}

interface AddTemplateStatus {
    type: 'success' | 'error' | 'info' | '';
    message: string;
}


// New function to render text with bold formatting for **text**
const renderTextWithBold = (text: string) => {
    if (!text) return text;
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return (
                <Typography
                    key={index}
                    component="span"
                    sx={{ fontWeight: 'bold', display: 'inline' }}
                >
                    {part.slice(2, -2)}
                </Typography>
            );
        }
        return <span key={index}>{part}</span>;
    });
};

function SoapNoteGenerator() {
    const [leftTab, setLeftTab] = useState(0);
    const [rightTab, setRightTab] = useState(-1);
    const [generatedOutputTab, setGeneratedOutputTab] = useState(0);
    const [showTemplateTabs, setShowTemplateTabs] = useState(false);
    const [templateView, setTemplateView] = useState('all');
    const [isAddingTemplate, setIsAddingTemplate] = useState(false);
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [audioInputText, setAudioInputText] = useState('');
    const [audioGeneratedNote, setAudioGeneratedNote] = useState<GeneratedNote | null>(null);
    const [textInputText, setTextInputText] = useState('');
    const [textGeneratedNote, setTextGeneratedNote] = useState<GeneratedNote | null>(null);
    const [template, setTemplate] = useState('');
    const [selectedTemplateName, setSelectedTemplateName] = useState('');
    const [, setSelectedTemplateDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [templates, setTemplates] = useState<Template[]>([]);
    const [userTemplates, setUserTemplates] = useState<Template[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [newTemplateText, setNewTemplateText] = useState('');
    const [addTemplateStatus, setAddTemplateStatus] = useState<AddTemplateStatus | ''>('');
    const [isRecordingActive, setIsRecordingActive] = useState(false);
    const [isRecordingInitial, setIsRecordingInitial] = useState(false);
    const [isRecordingPaused, setIsRecordingPaused] = useState(false);
    const [isTextSaved, setIsTextSaved] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const recordedAudioUrl = useRef<string | null>(null);
    const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
    const [showRecordedAudio, setShowRecordedAudio] = useState(false);
    const [isFileProcessing, setIsFileProcessing] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedTemplateDetails, setSelectedTemplateDetails] = useState<Template | null>(null);

    const [showFullPageLoader, setShowFullPageLoader] = useState(false);
    const [showTextArea, setShowTextArea] = useState(false);
    const [isAddTemplateModalOpen, setIsAddTemplateModalOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (loading) {
            setShowFullPageLoader(true);
        } else {
            const timer = setTimeout(() => {
                setShowFullPageLoader(false);
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [loading]);

    useEffect(() => {
        if (rightTab === 0) {
            setTemplateView('all');
        }
    }, [rightTab]);

    useEffect(() => {
        if (rightTab === 0 && showTemplateTabs) {
            if (templateView === 'public') {
                fetchTemplates();
            } else if (templateView === 'user') {
                fetchUserTemplates();
            } else if (templateView === 'all') {
                fetchTemplates();
                fetchUserTemplates();
            }
        }
    }, [rightTab, showTemplateTabs, templateView]);

    useEffect(() => {
        if (leftTab === 0) {
            if (audioGeneratedNote || audioInputText) {
                setRightTab(3);
                setShowTemplateTabs(false);
                setIsAddingTemplate(false);
            } else if (isRecordingInitial || isRecordingActive || showRecordedAudio) {
                setRightTab(4);
                setShowTemplateTabs(false);
                setIsAddingTemplate(false);
            } else if (template) {
                setRightTab(0);
                setShowTemplateTabs(true);
                setIsAddingTemplate(false);
            } else {
                setRightTab(-1);
                setShowTemplateTabs(false);
                setIsAddingTemplate(false);
            }
        } else {
            if (textGeneratedNote || textInputText || showTextArea) {
                setRightTab(3);
                setShowTemplateTabs(false);
                setIsAddingTemplate(false);
            } else if (template) {
                setRightTab(0);
                setShowTemplateTabs(true);
                setIsAddingTemplate(false);
            } else {
                setRightTab(-1);
                setShowTemplateTabs(false);
                setIsAddingTemplate(false);
            }
        }
        setGeneratedOutputTab(0);
    }, [leftTab, audioGeneratedNote, audioInputText, textGeneratedNote, textInputText, isRecordingInitial, isRecordingActive, showRecordedAudio, template, showTextArea]);

    const fetchTemplates = async () => {
        if (loading) return;

        setLoading(true);
        setError('');
        const accessToken = localStorage.getItem('access_token');

        if (!accessToken) {
            setError('Authentication token not found. Please log in.');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('http://127.0.0.1:8000/templates/', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to fetch templates');
            }
            const data = await response.json();
            setTemplates(data.templates);
        } catch (err: unknown) {
            console.error('Error fetching templates:', err);
            setError((err as Error).message || 'Failed to load templates. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const fetchUserTemplates = async () => {
        setLoading(true);
        setError('');
        const accessToken = localStorage.getItem('access_token');

        if (!accessToken) {
            setError('Authentication token not found. Please log in.');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('http://127.0.0.1:8000/show_user_templates/', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to fetch your templates');
            }
            const data = await response.json();
            setUserTemplates(data.user_prompts);
        } catch (err: unknown) {
            console.error('Error fetching user templates:', err);
            setError((err as Error).message || 'Failed to load your templates. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const handleAddTemplate = async () => {
        if (!newTemplateText.trim()) {
            setAddTemplateStatus({ type: 'error', message: 'Template text cannot be empty.' });
            return;
        }

        setLoading(true);
        setError('');
        setAddTemplateStatus('');

        const accessToken = localStorage.getItem('access_token');
        if (!accessToken) {
            setAddTemplateStatus({ type: 'error', message: 'Authentication token not found. Please log in.' });
            setLoading(false);
            return;
        }

        const formData = new FormData();
        formData.append('promptInput', newTemplateText);

        try {
            const response = await fetch('http://127.0.0.1:8000/add_template', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                },
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to add template.');
            }

            const result = await response.json();
            if (result.status === 'success') {
                setAddTemplateStatus({ type: 'success', message: 'Template added successfully!' });
                setNewTemplateText('');
                setIsAddTemplateModalOpen(false);
                setRightTab(0);
                setShowTemplateTabs(true);
                await fetchUserTemplates();
            } else if (result.status === 'exists') {
                setAddTemplateStatus({ type: 'info', message: 'Template with this text already exists.' });
            } else {
                setAddTemplateStatus({ type: 'error', message: result.message || 'An unknown error occurred.' });
            }
        } catch (err: unknown) {
            console.error('Error adding template:', err);
            setAddTemplateStatus({ type: 'error', message: (err as Error).message || 'An error occurred while adding the template.' });
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTemplate = async (templateId: string) => {
        if (!window.confirm("Are you sure you want to delete this template?")) {
            return;
        }

        setLoading(true);
        setError('');

        const accessToken = localStorage.getItem('access_token');
        if (!accessToken) {
            setError('Authentication token not found. Please log in.');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`http://127.0.0.1:8000/delete_template/${templateId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to delete template');
            }

            // Refresh lists
            await fetchUserTemplates();
            // If the deleted template was selected, clear selection
            if (template === templateId) {
                setTemplate('');
                setSelectedTemplateName('');
                setSelectedTemplateDescription('');
            }

        } catch (err: unknown) {
            console.error('Error deleting template:', err);
            setError((err as Error).message || 'Failed to delete template');
        } finally {
            setLoading(false);
        }
    };

    const handleLeftTabChange = (_event: React.SyntheticEvent, newValue: number) => {
        if (leftTab === 0 && newValue === 1) {
            setAudioFile(null);
            setAudioGeneratedNote(null);
            setAudioInputText('');
            setSelectedTemplateName('');
            setSelectedTemplateDescription('');
            setTemplate('');
            setRightTab(3);
            setShowTextArea(true);
            setIsTextSaved(false);
        } else if (leftTab === 1 && newValue === 0) {
            setTextInputText('');
            setTextGeneratedNote(null);
            setSelectedTemplateName('');
            setSelectedTemplateDescription('');
            setTemplate('');
            setShowTextArea(false);
            setRightTab(-1);
            setIsTextSaved(false);
        }

        setLeftTab(newValue);
        setShowTemplateTabs(false);
        setGeneratedOutputTab(0);
    };





    const handleGeneratedOutputTabChange = (_event: React.SyntheticEvent, newValue: number) => {
        setGeneratedOutputTab(newValue);
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
            setAudioFile(selectedFile);
            setLoading(true);
            setIsFileProcessing(true);
            setError('');
            setAudioInputText('');
            setAudioGeneratedNote(null);
            setTextGeneratedNote(null);
            setTextInputText('');
            setShowTemplateTabs(false);
            setIsAddingTemplate(false);
            setRightTab(-1);
            setIsRecordingActive(false);
            setIsRecordingInitial(false);
            setIsRecordingPaused(false);
            setShowRecordedAudio(false);
            recordedAudioUrl.current = null;
            audioChunksRef.current = [];

            const formData = new FormData();
            formData.append('fileInput', selectedFile);

            const accessToken = localStorage.getItem('access_token');
            if (!accessToken) {
                setError('Authentication token not found. Please log in.');
                setLoading(false);
                setIsFileProcessing(false);
                return;
            }

            try {
                const response = await fetch('http://127.0.0.1:8000/upload_audio', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                    },
                    body: formData,
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.detail || 'Failed to upload file for transcription');
                }

                const result = await response.json();
                if (result && result.transcription) {
                    setAudioInputText(result.transcription);
                    setRightTab(3);
                } else {
                    setError('Transcription not received from backend.');
                }
            } catch (err: unknown) {
                console.error('Error during file upload/transcription:', err);
                setError((err as Error).message || 'An error occurred during file upload or transcription.');
            } finally {
                setLoading(false);
                setIsFileProcessing(false);
            }
        }
    };

    const handleInitialRecordClick = async () => {
        if (isRecordingInitial) return;

        setError('');
        setAudioInputText('');
        setAudioFile(null);
        setAudioGeneratedNote(null);
        setTextGeneratedNote(null);
        setTextInputText('');
        setShowTemplateTabs(false);
        setIsAddingTemplate(false);
        setShowRecordedAudio(false);
        if (recordedAudioUrl.current) {
            URL.revokeObjectURL(recordedAudioUrl.current);
            recordedAudioUrl.current = null;
        }
        audioChunksRef.current = [];

        const accessToken = localStorage.getItem('access_token');
        if (!accessToken) {
            setError('Authentication token not found. Please log in.');
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            audioChunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (event) => {
                audioChunksRef.current.push(event.data);
            };

            mediaRecorderRef.current.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                recordedAudioUrl.current = URL.createObjectURL(audioBlob);
                setShowRecordedAudio(true);
                setRightTab(4);
            };

            setIsRecordingInitial(true);
            setRightTab(4);
        } catch (err: unknown) {
            setError('Permission denied or microphone not found. Please enable microphone access.');
            console.error('Error accessing microphone:', err);
            setIsRecordingInitial(false);
        }
    };

    const handleStartRecording = () => {
        if (!mediaRecorderRef.current || isRecordingActive) return;

        try {
            mediaRecorderRef.current.start();
            setIsRecordingActive(true);
            setIsRecordingPaused(false);
            setRightTab(4);
            setShowTemplateTabs(false);
            setIsAddingTemplate(false);
        } catch (e: unknown) {
            setError('Error starting recording: ' + (e as Error).message);
            console.error(e);
        }
    };

    const handleStopRecording = () => {
        if (mediaRecorderRef.current && isRecordingActive) {
            mediaRecorderRef.current.stop();
            setIsRecordingActive(false);
            setIsRecordingInitial(false);
            setIsRecordingPaused(false);
            setRightTab(4);
            setShowTemplateTabs(false);
            setIsAddingTemplate(false);
        }
    };

    const handlePauseResumeRecording = () => {
        if (mediaRecorderRef.current) {
            if (isRecordingPaused) {
                mediaRecorderRef.current.resume();
                setIsRecordingPaused(false);
            } else {
                mediaRecorderRef.current.pause();
                setIsRecordingPaused(true);
            }
        }
    };

    const handleCancelInitialRecord = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.stream) {
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
            mediaRecorderRef.current = null;
        }
        setIsRecordingInitial(false);
        setIsRecordingActive(false);
        setIsRecordingPaused(false);
        setShowRecordedAudio(false);
        if (recordedAudioUrl.current) {
            URL.revokeObjectURL(recordedAudioUrl.current);
            recordedAudioUrl.current = null;
        }
        audioChunksRef.current = [];
        setRightTab(-1);
        setShowTemplateTabs(false);
        setIsAddingTemplate(false);
        setGeneratedOutputTab(0);
    };

    const handleUploadRecordedAudio = async () => {
        if (!recordedAudioUrl.current) {
            setError("No audio recorded to upload.");
            return;
        }

        setLoading(true);
        setError('');
        setShowTemplateTabs(false);
        setIsAddingTemplate(false);

        const audioBlob = await fetch(recordedAudioUrl.current).then(r => r.blob());
        const formData = new FormData();
        formData.append('fileInput', audioBlob, 'recorded_audio.webm');

        const accessToken = localStorage.getItem('access_token');
        if (!accessToken) {
            setError('Authentication token not found. Please log in.');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('http://127.0.0.1:8000/upload_audio', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                },
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to upload recorded audio for transcription.');
            }

            const result = await response.json();
            if (result && result.transcription) {
                setAudioInputText(result.transcription);
                setRightTab(3);
                setGeneratedOutputTab(0);
            } else {
                setError('Transcription not received from backend.');
            }
        } catch (transcriptionError: unknown) {
            console.error('Error uploading recorded audio/transcription:', transcriptionError);
            setError((transcriptionError as Error).message || 'An error occurred during audio upload or transcription.');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteRecordedAudio = () => {
        if (recordedAudioUrl.current) {
            URL.revokeObjectURL(recordedAudioUrl.current);
            recordedAudioUrl.current = null;


        }
        audioChunksRef.current = [];
        setShowRecordedAudio(false);
        setAudioInputText('');
        setAudioFile(null);
        setAudioGeneratedNote(null);
        setIsRecordingInitial(false);
        setRightTab(-1);
        setShowTemplateTabs(false);
        setIsAddingTemplate(false);
        setGeneratedOutputTab(0);
    };

    const handleClearTranscription = () => {
        setAudioInputText('');
        setAudioFile(null);
        setAudioGeneratedNote(null);
        setShowRecordedAudio(false);
        if (recordedAudioUrl.current) {
            URL.revokeObjectURL(recordedAudioUrl.current);
            recordedAudioUrl.current = null;
        }
        audioChunksRef.current = [];
        setRightTab(-1);
        setShowTemplateTabs(false);
        setIsAddingTemplate(false);
        setGeneratedOutputTab(0);
    };

    const truncateWords = (text: string, numWords: number) => {
        if (!text) return '';
        const words = text.split(' ');
        if (words.length <= numWords) {
            return text;
        }
        return words.slice(0, numWords).join(' ') + '...';
    };

    const handleSeekBackward = () => {
        if (audioPlayerRef.current) {
            audioPlayerRef.current.currentTime = Math.max(0, audioPlayerRef.current.currentTime - 10);
        }
    };

    const handleSeekForward = () => {
        if (audioPlayerRef.current) {
            audioPlayerRef.current.currentTime = Math.min(audioPlayerRef.current.duration, audioPlayerRef.current.currentTime + 10);
        }
    };

    const handleTemplateSelect = (templateId: string) => {
        const selected = templates.find((tmpl) => tmpl.id === templateId) || userTemplates.find((tmpl) => tmpl.id === templateId);
        if (selected) {
            setTemplate(selected.id || '');
            setSelectedTemplateName(selected.text || selected.prompt_text || '');
            setSelectedTemplateDescription(selected.description || 'No description provided.');
            setIsViewModalOpen(false);

            if ((leftTab === 0 && audioInputText) || (leftTab === 1 && textInputText)) {
                setRightTab(3);
                setShowTemplateTabs(false);
                setIsAddingTemplate(false);
            } else {
                setRightTab(0);
                setShowTemplateTabs(true);
                setIsAddingTemplate(false);
            }
        }
    };

    const handleViewTemplate = (templateId: string) => {
        const details = templates.find((tmpl) => tmpl.id === templateId) || userTemplates.find((tmpl) => tmpl.id === templateId);
        setSelectedTemplateDetails(details || null);
        setIsViewModalOpen(true);
    };

    const handleCloseViewModal = () => {
        setIsViewModalOpen(false);
        setSelectedTemplateDetails(null);
    };

    const handleCloseAddTemplateModal = () => {
        setIsAddTemplateModalOpen(false);
        setNewTemplateText('');
        setAddTemplateStatus('');
    };

    const handleGenerate = async () => {
        setLoading(true);
        setError('');
        if (leftTab === 0) {
            setAudioGeneratedNote(null);
        } else {
            setTextGeneratedNote(null);
        }
        setGeneratedOutputTab(0);
        setShowTemplateTabs(false);
        setIsAddingTemplate(false);

        let currentInputText = '';
        let endpoint = '';
        let formData = new FormData();

        const accessToken = localStorage.getItem('access_token') || 'test_token';

        if (leftTab === 0) {
            currentInputText = audioInputText;
            if (!currentInputText) {
                setError("Please upload an audio/video file or record audio and ensure transcription is complete before generating.");
                setLoading(false);
                return;
            }
            endpoint = 'http://127.0.0.1:8000/process_audio';
            formData.append('transcription', currentInputText);
        } else {
            currentInputText = textInputText;
            if (!currentInputText) {
                setError("Please enter some text to generate a SOAP note.");
                setLoading(false);
                return;
            }
            endpoint = 'http://127.0.0.1:8000/process_text';
            formData.append('textInput', currentInputText);
        }

        if (!template) {
            setError("Please select a template to generate the SOAP note.");
            setLoading(false);
            return;
        }

        const selectedTemplate = templates.find(t => t.id === template) || userTemplates.find(t => t.id === template);
        if (!selectedTemplate) {
            setError("Selected template not found.");
            setLoading(false);
            return;
        }

        const templateContentToSend = selectedTemplate.text || selectedTemplate.prompt_text || '';
        if (leftTab === 0) {
            formData.append('promptInput', templateContentToSend);
        } else {
            formData.append('promptInputText', templateContentToSend);
        }

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                },
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || `Failed to generate SOAP note from ${leftTab === 0 ? 'audio' : 'text'}.`);
            }

            const result = await response.json();
            const generatedData = {
                input_text: currentInputText,
                soap_note: result.soap_note,
                json_output: result.json_output,
            };

            if (leftTab === 0) {
                setAudioGeneratedNote(generatedData);
            } else {
                setTextGeneratedNote(generatedData);
            }

            setRightTab(3);
        } catch (err: unknown) {
            console.error('Error generating SOAP note:', err);
            setError((err as Error).message || 'An error occurred during SOAP note generation.');
        } finally {
            setLoading(false);
        }
    };

    const handleClickToType = () => {
        setShowTextArea(true);
        setRightTab(3);
        setShowTemplateTabs(false);
        setIsAddingTemplate(false);
    };

    const handleSaveText = () => {
        if (textInputText.length === 0) {
            setRightTab(-1);
            setShowTextArea(false);
        }
    };

    const filteredTemplates = templates.filter(tmpl =>
        (tmpl.text || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (tmpl.description && tmpl.description.toLowerCase().includes(searchTerm.toLowerCase()))
    ).sort((a, b) => (Number(a.id) || 0) - (Number(b.id) || 0));

    const filteredUserTemplates = userTemplates.filter(tmpl =>
        (tmpl.prompt_text || '').toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => (a.prompt_text || '').localeCompare(b.prompt_text || ''));

    const currentInputText = leftTab === 0 ? audioInputText : textInputText;
    const currentGeneratedNote = leftTab === 0 ? audioGeneratedNote : textGeneratedNote;
    const showWelcomeLogo = rightTab === -1 && !loading && !audioInputText && !textInputText &&
        !audioGeneratedNote && !textGeneratedNote && !template &&
        !isRecordingInitial && !isRecordingActive && !showRecordedAudio && !showTextArea;

    return (
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, height: '90vh', overflow: 'hidden' }}>
            {showFullPageLoader && <FullPageLoader />}

            <Box sx={{ width: { xs: '100%', sm: '40%', md: '28%' }, p: 3, bgcolor: '#fff', borderRight: { xs: 'none', sm: '1px solid #e0e0e0' }, borderBottom: { xs: '1px solid #e0e0e0', sm: 'none' } }}>
                <Tabs
                    value={leftTab}
                    onChange={handleLeftTabChange}
                    variant="fullWidth"
                    sx={{ bgcolor: '#ccc', borderRadius: '5px', p: '4px' }}
                >
                    <Tab
                        label="Audio to AI Summarization"
                        sx={{
                            bgcolor: leftTab === 0 ? 'white' : '#ccc',
                            border: '1px solid #ccc',
                            fontWeight: 'bold',
                            textTransform: 'none',
                            borderRadius: '5px',
                            color: 'black',
                        }}
                    />
                    <Tab
                        label="Text to AI Summarization"
                        sx={{
                            color: 'black',
                            bgcolor: leftTab === 1 ? 'white' : '#ccc',
                            border: '1px solid #ccc',
                            borderRadius: '5px',
                            fontWeight: 'bold',
                            textTransform: 'none',
                            cursor: 'pointer',
                        }}
                    />
                </Tabs>

                {leftTab === 0 ? (
                    <>
                        <Typography variant="subtitle1" fontWeight="bold" mt={4}>
                            Upload Files or Record
                        </Typography>

                        <Paper
                            variant="outlined"
                            sx={{
                                mt: 2,
                                p: 4,
                                borderStyle: 'dashed',
                                borderWidth: '2px',
                                borderRadius: '12px',
                                borderColor: '#ccc',
                                textAlign: 'center',
                                color: '#000',
                                opacity: (isFileProcessing || loading || isRecordingInitial || isRecordingActive || showRecordedAudio || audioInputText) ? 0.5 : 1,
                                pointerEvents: (isFileProcessing || loading || isRecordingInitial || isRecordingActive || showRecordedAudio || audioInputText) ? 'none' : 'auto',
                            }}
                        >
                            <Typography>Drop your files</Typography>
                            <Typography>or</Typography>
                            <Button
                                variant="contained"
                                sx={{ mt: 1, bgcolor: '#1303a9' }}
                                component="label"
                                disabled={!!(isFileProcessing || loading || isRecordingInitial || isRecordingActive || showRecordedAudio || audioInputText)}
                            >
                                Browse
                                <input type="file" hidden onChange={handleFileUpload} accept="video/*, text/*, audio/*" ref={fileInputRef} />
                            </Button>
                            {audioFile && <Typography mt={1} variant="body2">{audioFile.name}</Typography>}
                        </Paper>

                        <Typography variant="subtitle1" fontWeight="bold" mt={6} mb={2}>
                            Record
                        </Typography>
                        <Box
                            sx={{
                                backgroundColor: '#fdeaea',
                                borderRadius: 2,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                height: 50,
                                mb: 2,
                                cursor: (isFileProcessing || isRecordingInitial || isRecordingActive || loading || audioInputText || showRecordedAudio) ? 'not-allowed' : 'pointer',
                                opacity: (isFileProcessing || isRecordingInitial || isRecordingActive || loading || audioInputText || showRecordedAudio) ? 0.5 : 1,
                            }}
                            onClick={!(isFileProcessing || isRecordingInitial || isRecordingActive || loading || audioInputText || showRecordedAudio) ? handleInitialRecordClick : undefined}
                        >
                            <IconButton
                                disabled={!!(isFileProcessing || isRecordingInitial || isRecordingActive || loading || audioInputText || showRecordedAudio)}
                                sx={{
                                    color: (isFileProcessing || isRecordingInitial || isRecordingActive || loading || audioInputText || showRecordedAudio) ? '#888' : 'red',
                                }}
                            >
                                <MicIcon />
                            </IconButton>
                            {isRecordingActive && (
                                <Typography variant="body2" color="error" ml={1}>
                                    Recording...
                                </Typography>
                            )}
                        </Box>

                        <Typography variant="subtitle1" fontWeight="bold" mt={6}>
                            Choose Template
                        </Typography>
                        <Box sx={{ mt: 2, mb: 5 }}>
                            {template ? (
                                <Box
                                    sx={{
                                        mt: 2,
                                        mb: 5,
                                        cursor: 'pointer',
                                    }}
                                    onClick={() => {
                                        if (!isFileProcessing && !loading && !isRecordingInitial && !isRecordingActive) {
                                            setTemplate('');
                                            setSelectedTemplateName('');
                                            setSelectedTemplateDescription('');
                                            setRightTab(0);
                                            setShowTemplateTabs(true);
                                            setIsAddingTemplate(false);
                                        }
                                    }}
                                >
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            bgcolor: '#f1efff',
                                            p: 2,
                                            borderRadius: 1,
                                            textAlign: 'center'
                                        }}
                                    >
                                        <Typography variant="body1" fontWeight="bold">
                                            {truncateWords(selectedTemplateName, 2)}
                                        </Typography>
                                    </Box>
                                </Box>
                            ) : (
                                <Button
                                    variant="outlined"
                                    fullWidth
                                    onClick={() => {
                                        setRightTab(0);
                                        setShowTemplateTabs(true);
                                        setIsAddingTemplate(false);
                                    }}
                                    sx={{
                                        backgroundColor: '#f7f6ff',
                                        borderColor: '#a99eff',
                                        color: 'black',
                                        fontWeight: 'bold',
                                        textTransform: 'none',
                                        borderRadius: '12px',
                                        height: '50px',
                                        '&:hover': {
                                            backgroundColor: '#ecebff',
                                            borderColor: '#7f7fff',
                                        },
                                    }}
                                    disabled={isFileProcessing || loading || isRecordingInitial || isRecordingActive}
                                >
                                    Select Template
                                </Button>
                            )}
                        </Box>

                        {error && (
                            <Typography color="error" sx={{ mt: 1 }}>
                                {error}
                            </Typography>
                        )}

                        <Button
                            variant="contained"
                            fullWidth
                            onClick={() => {
                                if (loading || isFileProcessing || isRecordingInitial || isRecordingActive) return;

                                const showError = (msg: string) => {
                                    setError(msg);
                                    setTimeout(() => {
                                        setError('');
                                    }, 2000);
                                };

                                if (!audioInputText && !template) {
                                    showError('Please upload the file and select a template');
                                    return;
                                }
                                if (!audioInputText) {
                                    showError('Please upload the file');
                                    return;
                                }
                                if (!template) {
                                    showError('Please select a template');
                                    return;
                                }

                                setError('');
                                handleGenerate();
                            }}
                            sx={{
                                bgcolor: '#10069f',
                                fontWeight: 'bold',
                                textTransform: 'none',
                                borderRadius: 1,
                                py: 1.5,
                                cursor:
                                    loading || !template || !audioInputText || isFileProcessing || isRecordingInitial || isRecordingActive
                                        ? 'not-allowed'
                                        : 'pointer',
                                '&:hover': {
                                    bgcolor: '#0d057e',
                                },
                                mt: 2
                            }}
                        >
                            {loading ? <CircularProgress size={24} color="inherit" /> : 'Generate'}
                        </Button>
                    </>
                ) : (
                    <Container sx={{ py: 4, px: 4 }}>
                        <Paper elevation={0} sx={{ borderRadius: 2 }}>
                            <Typography fontWeight="bold" mb={1}>
                                Text
                            </Typography>
                            <Button
                                variant="outlined"
                                fullWidth
                                onClick={handleClickToType}
                                sx={{
                                    backgroundColor: '#f7f6ff',
                                    borderColor: '#a99eff',
                                    color: 'black',
                                    fontWeight: 'bold',
                                    textTransform: 'none',
                                    borderRadius: '12px',
                                    height: '50px',
                                    '&:hover': {
                                        backgroundColor: '#ecebff',
                                        borderColor: '#7f7fff',
                                    },
                                    mt: 2
                                }}
                                disabled={isFileProcessing || loading || isRecordingInitial || isRecordingActive}
                            >
                                Click to Type
                            </Button>

                            <Typography fontWeight="bold" mb={1} mt={8}>
                                Choose Template
                            </Typography>
                            <Box sx={{ mt: 2, mb: 5 }}>
                                {template ? (
                                    <Box
                                        sx={{
                                            mt: 2,
                                            mb: 5,
                                            cursor: 'pointer',
                                        }}
                                        onClick={() => {
                                            if (!isFileProcessing && !loading && !isRecordingInitial && !isRecordingActive) {
                                                setTemplate('');
                                                setSelectedTemplateName('');
                                                setSelectedTemplateDescription('');
                                                setRightTab(0);
                                                setShowTemplateTabs(true);
                                                setIsAddingTemplate(false);
                                            }
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                bgcolor: '#f1efff',
                                                p: 2,
                                                borderRadius: 1,
                                                textAlign: 'center'
                                            }}
                                        >
                                            <Typography variant="body1" fontWeight="bold">
                                                {truncateWords(selectedTemplateName, 2)}
                                            </Typography>
                                        </Box>
                                    </Box>
                                ) : (
                                    <Button
                                        variant="outlined"
                                        fullWidth
                                        onClick={() => {
                                            setRightTab(0);
                                            setShowTemplateTabs(true);
                                            setIsAddingTemplate(false);
                                        }}
                                        sx={{
                                            backgroundColor: '#f7f6ff',
                                            borderColor: '#a99eff',
                                            color: 'black',
                                            fontWeight: 'bold',
                                            textTransform: 'none',
                                            borderRadius: '12px',
                                            height: '50px',
                                            boxShadow: 'none',
                                            '&:hover': {
                                                backgroundColor: '#ecebff',
                                                borderColor: '#7f7fff',
                                                boxShadow: 'none',
                                            },
                                        }}
                                        disabled={isFileProcessing || loading || isRecordingInitial || isRecordingActive}
                                    >
                                        Select Template
                                    </Button>
                                )}
                            </Box>

                            {error && (
                                <Typography color="error" sx={{ mt: 1, mb: 1 }}>
                                    {error}
                                </Typography>
                            )}
                            <Button
                                variant="contained"
                                fullWidth
                                onClick={() => {
                                    if (loading || isFileProcessing || isRecordingInitial || isRecordingActive) return;

                                    const showError = (msg: string) => {
                                        setError(msg);
                                        setTimeout(() => {
                                            setError('');
                                        }, 3000);
                                    };

                                    if (!isTextSaved) {
                                        showError('Please Enter your text and save before generating.');
                                        return;
                                    }

                                    if (!textInputText && !template) {
                                        showError('Please upload the file and select a template');
                                        return;
                                    }
                                    if (!textInputText) {
                                        showError('Please upload the file');
                                        return;
                                    }
                                    if (!template) {
                                        showError('Please select a template');
                                        return;
                                    }

                                    setError('');
                                    handleGenerate();
                                }}
                                sx={{
                                    bgcolor: '#10069f',
                                    fontWeight: 'bold',
                                    textTransform: 'none',
                                    borderRadius: 1,
                                    py: 1.5,
                                    mt: 2,
                                    '&:hover': {
                                        bgcolor: '#1303A9',
                                    },
                                    cursor:
                                        loading || !template || !textInputText || isFileProcessing || isRecordingInitial || isRecordingActive || !isTextSaved
                                            ? 'not-allowed'
                                            : 'pointer',
                                }}
                            >
                                {loading ? <CircularProgress size={24} color="inherit" /> : 'Generate'}
                            </Button>
                        </Paper>
                    </Container>
                )}
            </Box>

            <Box
                sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    px: { xs: 2, sm: 4 },
                    pb: 4,
                    justifyContent: (showWelcomeLogo || (loading && rightTab !== 4)) ? 'center' : 'flex-start',
                    alignItems: (showWelcomeLogo || (loading && rightTab !== 4)) ? 'center' : 'stretch',
                    overflowY: 'auto'
                }}
            >
                {loading && rightTab !== 4 && (
                    <Box sx={{ textAlign: 'center', flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                        <Box sx={{ mb: 2 }}>
                            <img src={logo} alt="Logo" style={{ width: 100, height: 80 }} />
                        </Box>
                        <Typography variant="h4" fontWeight="bold" color="#1e0acc">
                            Mediverse
                        </Typography>
                        <Typography sx={{ mt: 1, maxWidth: 400, color: '#666' }}>
                            Enter or upload clinical notes to convert them into a structured format.
                        </Typography>
                    </Box>
                )}

                {(!loading || rightTab === 4) && (
                    <>
                        {(showTemplateTabs || rightTab === 3) && (
                            <Box
                                sx={{
                                    width: '100%',
                                    borderColor: 'divider',
                                    mt: 1,
                                    mb: 2,
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    {showTemplateTabs && rightTab === 0 && (
                                        <>
                                            <Select
                                                value={templateView}
                                                onChange={(e) => {
                                                    setTemplateView(e.target.value);
                                                    setRightTab(0);
                                                    setIsAddingTemplate(false);
                                                }}
                                                sx={{
                                                    minWidth: 150,
                                                    borderRadius: 1,
                                                    height: '36px',
                                                    fontSize: '14px',
                                                    '& .MuiSelect-select': {
                                                        py: '6px',
                                                    },
                                                    ml: 1
                                                }}
                                            >
                                                <MenuItem value="all" sx={{ fontWeight: 400, fontFamily: 'Roboto, sans-serif', fontSize: '14px' }}>
                                                    All Templates
                                                </MenuItem>
                                                <MenuItem value="public" sx={{ fontWeight: 400, fontFamily: 'Roboto, sans-serif', fontSize: '14px' }}>
                                                    Public Templates
                                                </MenuItem>
                                                <MenuItem value="user" sx={{ fontWeight: 400, fontFamily: 'Roboto, sans-serif', fontSize: '14px' }}>
                                                    My Templates
                                                </MenuItem>
                                            </Select>
                                            <Button
                                                variant="outlined"
                                                startIcon={<AddIcon />}
                                                onClick={() => {
                                                    setRightTab(0);
                                                    setIsAddTemplateModalOpen(true);
                                                    setAddTemplateStatus('');
                                                }}
                                                sx={{
                                                    borderColor: '#1303A8',
                                                    color: '#1303A8',
                                                    fontWeight: 'bold',
                                                    textTransform: 'none',
                                                    borderRadius: 1,
                                                    py: 0.5,
                                                    px: 3,
                                                    '&:hover': {
                                                        borderColor: '#1303A9',
                                                        backgroundColor: '#f1f0ff',
                                                    },
                                                }}
                                            >
                                                Create Template
                                            </Button>
                                        </>
                                    )}
                                </Box>
                                {showTemplateTabs && rightTab === 0 && (
                                    <TextField
                                        variant="outlined"
                                        placeholder="Search template"
                                        size="small"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <SearchIcon />
                                                </InputAdornment>
                                            ),
                                            sx: {
                                                borderRadius: 2,
                                                bgcolor: '#f1efff',
                                                height: 36,
                                                fontSize: '0.8rem',
                                                paddingY: 0,
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: '#1303A9', // default border
                                                },
                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: '#1303A9', // hover state
                                                },
                                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: '#1303A9', // focused state
                                                    borderWidth: '2px',
                                                },
                                            },
                                        }}
                                        sx={{ width: 250, mr: 4 }}
                                    />
                                )}
                            </Box>
                        )}

                        {showTemplateTabs && rightTab === 0 && !isAddingTemplate && (
                            <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
                                {loading ? (
                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                                        <CircularProgress />
                                        <Typography variant="h6" sx={{ mt: 2 }}>
                                            {templateView === 'public' ? 'Loading Templates...' : 'Loading Your Templates...'}
                                        </Typography>
                                    </Box>
                                ) : templateView === 'public' ? (
                                    filteredTemplates.length > 0 ? (
                                        <Grid container spacing={3} justifyContent="center">
                                            {filteredTemplates.map((tmpl) => (
                                                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={tmpl.id}
                                                    sx={{
                                                        display: 'flex',
                                                        justifyContent: 'center',
                                                    }}
                                                >
                                                    <Card
                                                        onClick={() => handleTemplateSelect(tmpl.id)}
                                                        sx={{
                                                            height: '100%',
                                                            width: '100%',
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            justifyContent: 'space-between',
                                                            border: tmpl.id === template ? '2px solid #10069f' : '1px solid #e0e0e0',
                                                            boxShadow: tmpl.id === template ? '0px 0px 10px rgba(16, 6, 159, 0.3)' : 'none',
                                                            cursor: 'pointer',
                                                            transition: 'transform 0.2s, box-shadow 0.2s',
                                                            '&:hover': {
                                                                transform: 'translateY(-4px)',
                                                                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                                            }
                                                        }}
                                                    >
                                                        <CardContent sx={{ flexGrow: 1, overflow: 'hidden' }}>
                                                            <Typography variant="h6" component="div" sx={{ mb: 1, fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                                {tmpl.text}
                                                            </Typography>
                                                            <Typography variant="body2" color="text.secondary" sx={{
                                                                maxHeight: 100,
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis',
                                                                display: '-webkit-box',
                                                                WebkitLineClamp: 4,
                                                                WebkitBoxOrient: 'vertical',
                                                            }}>
                                                                {tmpl.description || 'A concise description of this medical note template.'}
                                                            </Typography>
                                                        </CardContent>
                                                        <CardActions sx={{ justifyContent: 'flex-end', p: 2 }}>
                                                            <Button
                                                                size="small"
                                                                variant="contained"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleViewTemplate(tmpl.id);
                                                                }}
                                                                sx={{ bgcolor: '#1303A8' }}
                                                            >
                                                                View
                                                            </Button>
                                                        </CardActions>
                                                    </Card>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    ) : (
                                        <Typography textAlign="center" color="text.secondary" mt={4}>
                                            No public templates found.
                                        </Typography>
                                    )
                                ) : templateView === 'user' ? (
                                    filteredUserTemplates.length > 0 ? (
                                        <Grid container spacing={3} justifyContent="center">
                                            {filteredUserTemplates.map((tmpl) => (
                                                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={tmpl.id}
                                                    sx={{
                                                        display: 'flex',
                                                        justifyContent: 'center',
                                                    }}
                                                >
                                                    <Card
                                                        onClick={() => handleTemplateSelect(tmpl.id)}
                                                        sx={{
                                                            height: '100%',
                                                            width: '100%',
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            justifyContent: 'space-between',
                                                            border: tmpl.id === template ? '2px solid #10069f' : '1px solid #e0e0e0',
                                                            boxShadow: tmpl.id === template ? '0px 0px 10px rgba(16, 6, 159, 0.3)' : 'none',
                                                            borderRadius: 2,
                                                            cursor: 'pointer',
                                                            transition: 'transform 0.2s, box-shadow 0.2s',
                                                            '&:hover': {
                                                                transform: 'translateY(-4px)',
                                                                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                                            }
                                                        }}
                                                    >
                                                        <CardContent sx={{ flexGrow: 1, overflow: 'hidden' }}>
                                                            <Typography variant="h6" component="div" sx={{ mb: 1, fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                                {(tmpl.prompt_text || '').substring(0, 50)}{(tmpl.prompt_text || '').length > 50 ? '...' : ''}
                                                            </Typography>
                                                            <Typography variant="body2" color="text.secondary" sx={{
                                                                maxHeight: 100,
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis',
                                                                display: '-webkit-box',
                                                                WebkitLineClamp: 4,
                                                                WebkitBoxOrient: 'vertical',
                                                            }}>
                                                                {tmpl.prompt_text}
                                                            </Typography>
                                                        </CardContent>
                                                        <CardActions sx={{ justifyContent: 'flex-end', p: 2 }}>
                                                            <Button
                                                                size="small"
                                                                variant="contained"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleViewTemplate(tmpl.id);
                                                                }}
                                                                sx={{ bgcolor: '#1303A8' }}
                                                            >
                                                                View
                                                            </Button>
                                                            <IconButton
                                                                size="small"
                                                                color="error"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDeleteTemplate(tmpl.id);
                                                                }}
                                                                sx={{ ml: 1 }}
                                                            >
                                                                <DeleteIcon />
                                                            </IconButton>
                                                        </CardActions>
                                                    </Card>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    ) : (
                                        <Typography textAlign="center" color="text.secondary" mt={4}>
                                            No custom templates found. Add one using the "Add Template" button.
                                        </Typography>
                                    )
                                ) : (
                                    <Grid container spacing={3} justifyContent="center">
                                        {[...filteredTemplates, ...filteredUserTemplates].map((tmpl) => (
                                            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={tmpl.id}
                                                sx={{
                                                    display: 'flex',
                                                    justifyContent: 'center',
                                                }}
                                            >
                                                <Card
                                                    onClick={() => handleTemplateSelect(tmpl.id)}
                                                    sx={{
                                                        height: '100%',
                                                        width: '100%',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        justifyContent: 'space-between',
                                                        border: tmpl.id === template ? '2px solid #10069f' : '1px solid #e0e0e0',
                                                        boxShadow: tmpl.id === template ? '0px 0px 10px rgba(16, 6, 159, 0.3)' : 'none',
                                                        borderRadius: 2,
                                                        cursor: 'pointer',
                                                        transition: 'transform 0.2s, box-shadow 0.2s',
                                                        '&:hover': {
                                                            transform: 'translateY(-4px)',
                                                            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                                        }
                                                    }}
                                                >
                                                    <CardContent sx={{ flexGrow: 1, overflow: 'hidden' }}>
                                                        <Typography variant="h6" component="div" sx={{ mb: 1, fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                            {(tmpl.text || tmpl.prompt_text || '').substring(0, 50)}{(tmpl.text || tmpl.prompt_text || '').length > 50 ? '...' : ''}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary" sx={{
                                                            maxHeight: 100,
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            display: '-webkit-box',
                                                            WebkitLineClamp: 4,
                                                            WebkitBoxOrient: 'vertical',
                                                        }}>
                                                            {tmpl.description || tmpl.prompt_text || 'No description provided.'}
                                                        </Typography>
                                                    </CardContent>
                                                    <CardActions sx={{ justifyContent: 'flex-end', p: 2 }}>
                                                        <Button
                                                            size="small"
                                                            variant="contained"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleViewTemplate(tmpl.id);
                                                            }}
                                                            sx={{ bgcolor: '#1303A9' }}
                                                        >
                                                            View
                                                        </Button>
                                                    </CardActions>
                                                </Card>
                                            </Grid>
                                        ))}
                                    </Grid>
                                )}
                            </Box>
                        )}

                        {leftTab === 0 && rightTab === 4 && isRecordingInitial && !isRecordingActive && !showRecordedAudio && (
                            <Box
                                sx={{
                                    width: '100%',
                                    flexGrow: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    maxWidth: 600,
                                    mx: 'auto'
                                }}
                            >
                                <Box
                                    sx={{
                                        p: 3,
                                        mb: 2,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        height: 'auto',
                                    }}
                                >
                                    <img
                                        src={audioVisualizerImage}
                                        alt="Live Audio Visualizer"
                                        style={{ maxWidth: '100%', height: 'auto', marginBottom: 1 }}
                                    />
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        onClick={handleStartRecording}
                                        sx={{ width: '50%', borderRadius: 4, color: 'error', textTransform: 'none' }}
                                    >
                                        Start
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        onClick={handleCancelInitialRecord}
                                        disabled={isRecordingActive}
                                        startIcon={<DeleteIcon />}
                                        sx={{ borderRadius: 8, color: 'error', textTransform: 'none' }}
                                        color="error"
                                    >
                                        Cancel
                                    </Button>
                                </Box>
                            </Box>
                        )}
                        {leftTab === 0 && rightTab === 4 && isRecordingActive && !showRecordedAudio && (
                            <Box
                                sx={{
                                    width: '100%',
                                    flexGrow: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    maxWidth: 600,
                                    mx: 'auto'
                                }}
                            >
                                <Box
                                    sx={{
                                        p: 3,
                                        mb: 2,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        height: 'auto',
                                    }}
                                >
                                    <img
                                        src={audioVisualizerImage}
                                        alt="Live Audio Visualizer"
                                        style={{ maxWidth: '100%', height: 'auto', marginBottom: 1 }}
                                    />
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
                                    <Button
                                        variant="contained"
                                        color="error"
                                        onClick={handleStopRecording}
                                        disabled={!mediaRecorderRef.current}
                                        startIcon={<StopIcon />}
                                        sx={{ borderRadius: 8, color: 'white', textTransform: 'none' }}
                                    >
                                        Stop
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        onClick={handlePauseResumeRecording}
                                        disabled={!isRecordingActive}
                                        startIcon={isRecordingPaused ? <PlayArrowIcon /> : <PauseIcon />}
                                        sx={{ borderRadius: 8, color: 'black', textTransform: 'none' }}
                                    >
                                        {isRecordingPaused ? 'Resume' : 'Pause'}
                                    </Button>
                                </Box>
                            </Box>
                        )}
                        {leftTab === 0 && rightTab === 4 && showRecordedAudio && recordedAudioUrl.current && (
                            <Box
                                sx={{
                                    p: 3,
                                    width: '100%',
                                    flexGrow: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    maxWidth: 800,
                                    mx: 'auto'
                                }}
                            >
                                <Typography variant="h6" fontWeight="bold" mb={2}>
                                    Recorded Audio
                                </Typography>
                                <Box sx={{ display: 'flex', mb: 2, justifyContent: 'center' }}>
                                    <IconButton onClick={handleSeekBackward}>
                                        <Replay10Icon />
                                    </IconButton>
                                    <IconButton onClick={handleSeekForward}>
                                        <Forward10Icon />
                                    </IconButton>
                                    <IconButton onClick={() => {
                                        if (audioPlayerRef.current) {
                                            audioPlayerRef.current.muted = !audioPlayerRef.current.muted;
                                            audioPlayerRef.current.dispatchEvent(new Event('volumechange'));
                                        }
                                    }}>
                                        {audioPlayerRef.current?.muted ? <VolumeOffIcon /> : <VolumeUpIcon />}
                                    </IconButton>
                                </Box>
                                <audio ref={audioPlayerRef} src={recordedAudioUrl.current} style={{ width: '100%' }} controls />
                                <Box sx={{ mt: 2, display: 'flex', gap: 2, justifyContent: 'center' }}>
                                    <Button
                                        variant="contained"
                                        onClick={handleUploadRecordedAudio}
                                        sx={{
                                            bgcolor: '#1303A8',
                                            color: 'white',
                                            borderRadius: 8,
                                            textTransform: 'none',
                                        }}
                                    >
                                        Upload
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="error"
                                        startIcon={<DeleteIcon />}
                                        onClick={handleDeleteRecordedAudio}
                                        sx={{
                                            borderRadius: 8,
                                            textTransform: 'none',
                                        }}
                                    >
                                        Delete
                                    </Button>
                                </Box>
                            </Box>
                        )}

                        {rightTab === 3 && (currentInputText || currentGeneratedNote || (leftTab === 1 && showTextArea)) && (
                            <Paper elevation={8} sx={{ p: 2, width: '90%', mr: 5, maxHeight: 'calc(85vh - 64px - 100px)', boxShadow: 'none', border: 'none' }}>
                                {(leftTab === 1 && showTextArea && !currentGeneratedNote) && (
                                    <>
                                        <TextField
                                            placeholder="Type your text here..."
                                            fullWidth
                                            value={textInputText}
                                            onChange={(e) => setTextInputText(e.target.value)}
                                            InputProps={{ sx: { bgcolor: '#f1efff', borderRadius: 1 } }}
                                            sx={{ mb: 2, overflowY: 'auto' }}
                                            multiline
                                            rows={18}
                                            disabled={isTextSaved}
                                        />
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                            <Button
                                                variant="contained"
                                                onClick={() => {
                                                    if (!textInputText.trim()) {
                                                        return;
                                                    }
                                                    if (isTextSaved) {
                                                        setTextInputText('');
                                                        setIsTextSaved(false);
                                                    } else {
                                                        handleSaveText();
                                                        setIsTextSaved(true);
                                                    }
                                                }}
                                                sx={{
                                                    bgcolor: '#1303A8',
                                                    fontWeight: 'bold',
                                                    textTransform: 'none',
                                                    borderRadius: 1,
                                                    py: 1,
                                                    px: 3,
                                                    cursor: !textInputText.trim() ? 'not-allowed' : 'pointer',
                                                }}
                                            >
                                                {isTextSaved ? 'Add New Text' : 'Save'}
                                            </Button>
                                        </Box>
                                    </>
                                )}

                                {(currentInputText && !currentGeneratedNote && !(leftTab === 1 && showTextArea)) && (
                                    <>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                            <Typography variant="h6" fontWeight="bold">
                                                {leftTab === 0 && audioFile ? audioFile.name : 'Transcribed Text'}
                                            </Typography>
                                        </Box>

                                        <Box
                                            sx={{
                                                borderRadius: 1,
                                                mb: 2,
                                                minHeight: 100,
                                                maxHeight: 200,
                                                overflowY: 'auto',
                                                border: '1px solid #eee',
                                                textAlign: 'center',
                                            }}
                                        >
                                            <Typography
                                                variant="body1"
                                                sx={{
                                                    whiteSpace: 'pre-wrap',
                                                    textAlign: 'left',
                                                    p: 2
                                                }}
                                            >
                                                {currentInputText}
                                            </Typography>
                                        </Box>

                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                            <Button
                                                variant="contained"
                                                onClick={handleClearTranscription}
                                                sx={{
                                                    bgcolor: '#1303A8',
                                                    fontWeight: 'bold',
                                                    textTransform: 'none',
                                                    borderRadius: 1,
                                                    px: 3,
                                                    py: 1,
                                                    '&:hover': {
                                                        bgcolor: '#0f027e',
                                                    },
                                                }}
                                            >
                                                Add new File
                                            </Button>
                                        </Box>
                                    </>
                                )}



                                {currentGeneratedNote && (
                                    <>
                                        {/* Tabs row + button aligned right */}
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                mb: 1,
                                                borderBottom: '1px solid #ddd',
                                                position: 'sticky',
                                                top: 0,
                                                backgroundColor: '#fff',
                                                zIndex: 1000,
                                                width: '100%',
                                            }}
                                        >
                                            <Tabs
                                                value={generatedOutputTab}
                                                onChange={handleGeneratedOutputTabChange}
                                                textColor="primary"
                                                TabIndicatorProps={{ style: { display: 'none' } }}
                                            >
                                                <Tab
                                                    label="Summaries"
                                                    sx={{
                                                        textTransform: 'none',
                                                        fontWeight: 'bold',
                                                        fontSize: '1.2rem',
                                                        minWidth: 'auto',
                                                        px: 2,
                                                        '&.Mui-selected': {
                                                            borderBottom: '2px solid #1303A8',
                                                            paddingBottom: '2px',
                                                        },
                                                        borderBottom:
                                                            generatedOutputTab === 0 ? '2px solid #1303A8' : 'none',
                                                    }}
                                                />
                                                <Tab
                                                    label="JSON Output"
                                                    sx={{
                                                        textTransform: 'none',
                                                        fontWeight: 'bold',
                                                        fontSize: '1.2rem',
                                                        minWidth: 'auto',
                                                        mt: 0.5,
                                                        px: 2,
                                                        '&.Mui-selected': {
                                                            borderBottom: '2px solid #1303A8',
                                                            paddingBottom: '2px',
                                                        },
                                                        borderBottom:
                                                            generatedOutputTab === 1 ? '2px solid #1303A8' : 'none',
                                                    }}
                                                />
                                            </Tabs>

                                            {/* Button on right */}
                                            <Button
                                                variant="contained"
                                                onClick={() => {
                                                    handleClearTranscription();
                                                    setTemplate('');
                                                    setSelectedTemplateName('');
                                                    setSelectedTemplateDescription('');
                                                    setRightTab(-1);
                                                    setShowTemplateTabs(false);
                                                    setAudioFile(null);
                                                    setAudioGeneratedNote(null);
                                                    setTextGeneratedNote(null);
                                                    setAudioInputText('');
                                                    setTextInputText('');
                                                    setIsFileProcessing(false);
                                                    setIsRecordingInitial(false);
                                                    setIsRecordingActive(false);
                                                    setIsRecordingPaused(false);
                                                    setShowRecordedAudio(false);
                                                    setIsTextSaved(false);
                                                    setShowTextArea(true);
                                                    if (fileInputRef.current) fileInputRef.current.value = '';
                                                }}
                                                sx={{
                                                    bgcolor: '#1303A8',
                                                    fontWeight: 'bold',
                                                    textTransform: 'none',
                                                    borderRadius: 1,
                                                    '&:hover': { bgcolor: '#0f0294' },
                                                }}
                                            >
                                                Generate New
                                            </Button>
                                        </Box>

                                        <Box sx={{ p: 2, pt: 2, borderRadius: 1, width: '109%', overflowY: 'auto' }}>
                                            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                                                {generatedOutputTab === 0 &&
                                                    renderTextWithBold(currentGeneratedNote.soap_note || 'SOAP Note not available.')}
                                                {generatedOutputTab === 1 &&
                                                    renderTextWithBold(currentGeneratedNote.json_output || 'JSON Output not available.')}
                                            </Typography>
                                        </Box>
                                    </>
                                )}


                                {!currentInputText && !currentGeneratedNote && !(leftTab === 1 && showTextArea) && (
                                    <Typography variant="body1" color="text.secondary" textAlign="center">
                                        No content to display. Upload an audio/video file, record audio, or enter text.
                                    </Typography>
                                )}
                            </Paper>
                        )}
                        {showWelcomeLogo && (
                            <Box sx={{ textAlign: 'center', flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                                <Box sx={{ mb: 2 }}>
                                    <img src={logo} alt="Logo" style={{ width: 100, height: 80 }} />
                                </Box>
                                <Typography variant="h4" fontWeight="bold" color="#1e0acc">
                                    Mediverse
                                </Typography>
                                <Typography sx={{ mt: 1, maxWidth: 400, color: '#666' }}>
                                    Enter or upload clinical notes to convert them into a structured format.
                                </Typography>
                            </Box>
                        )}

                        {!showWelcomeLogo && !showTemplateTabs && rightTab !== 3 && rightTab !== 4 && (
                            <Box sx={{ textAlign: 'center', flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                                <Box sx={{ mb: 2 }}>
                                    <img src={logo} alt="Logo" style={{ width: 100, height: 80 }} />
                                </Box>
                                <Typography variant="h4" fontWeight="bold" color="#1e0acc">
                                    Mediverse
                                </Typography>
                                <Typography sx={{ mt: 1, maxWidth: 400, color: '#666' }}>
                                    Enter or upload clinical notes to convert them into a structured format.
                                </Typography>
                            </Box>
                        )}
                    </>
                )}
                <Modal
                    open={isViewModalOpen}
                    onClose={handleCloseViewModal}
                    closeAfterTransition
                    BackdropProps={{
                        timeout: 500,
                    }}
                >
                    <Fade in={isViewModalOpen}>
                        <Box sx={{ ...modalStyle, position: 'relative' }}>
                            <IconButton
                                onClick={handleCloseViewModal}
                                sx={{
                                    position: 'absolute',
                                    top: 8,
                                    right: 8,
                                    color: '#000',
                                }}
                            >
                                <CloseIcon />
                            </IconButton>

                            <Typography
                                variant="body1"
                                sx={{
                                    whiteSpace: 'pre-wrap',
                                    maxHeight: '60vh',
                                    overflowY: 'auto',
                                    border: '1px solid #eee',
                                    p: 2,
                                    borderRadius: 1,
                                }}
                            >
                                {selectedTemplateDetails?.text ||
                                    selectedTemplateDetails?.prompt_text ||
                                    'Template content not available.'}
                            </Typography>

                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                                <Button
                                    variant="contained"
                                    onClick={() => {
                                        if (selectedTemplateDetails) {
                                            handleTemplateSelect(selectedTemplateDetails.id);
                                            handleCloseViewModal();
                                        }
                                    }}
                                    disabled={!selectedTemplateDetails}
                                    sx={{ bgcolor: '#1303A8' }}
                                >
                                    Select
                                </Button>
                            </Box>
                        </Box>
                    </Fade>
                </Modal>

                <Modal
                    open={isAddTemplateModalOpen}
                    onClose={handleCloseAddTemplateModal}
                    closeAfterTransition
                    BackdropProps={{
                        timeout: 500,
                    }}
                >
                    <Fade in={isAddTemplateModalOpen}>
                        <Box sx={modalStyle}>
                            <Typography sx={{ mb: 2, fontWeight: 'bold', fontSize: '1.5rem' }}>
                                Enter your template text below:
                            </Typography>
                            <TextField
                                placeholder="Enter your template text here..."
                                fullWidth
                                multiline
                                rows={20}
                                value={newTemplateText}
                                onChange={(e) => setNewTemplateText(e.target.value)}
                                sx={{ mb: 3 }}
                            />
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                <Button
                                    variant="contained"
                                    onClick={
                                        loading || !newTemplateText.trim()
                                            ? (e) => e.preventDefault()
                                            : handleAddTemplate
                                    }
                                    sx={{
                                        bgcolor: '#10069f',
                                        fontWeight: 'bold',
                                        textTransform: 'none',
                                        borderRadius: 1,
                                        py: 1,
                                        mt: 2,
                                        px: 3,
                                        '&:hover': {
                                            bgcolor: loading || !newTemplateText.trim() ? '#10069f' : '#0d057e',
                                        },
                                        cursor: loading || !newTemplateText.trim() ? 'not-allowed' : 'pointer',
                                    }}
                                >
                                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Done'}
                                </Button>
                            </Box>
                            {addTemplateStatus && typeof addTemplateStatus !== 'string' && (
                                <Alert severity={addTemplateStatus.type === '' ? 'info' : addTemplateStatus.type} sx={{ mt: 2 }}>
                                    {addTemplateStatus.message}
                                </Alert>
                            )}
                        </Box>
                    </Fade>
                </Modal>
            </Box>
        </Box>
    );
}
export default SoapNoteGenerator;