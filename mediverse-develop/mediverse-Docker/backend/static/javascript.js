// JavaScript Functions
function openTab(event, tabName) {
    // Hide all tab contents
    const tabcontent = document.getElementsByClassName("tabcontent");
    for (let i = 0; i < tabcontent.length; i++) {
        tabcontent[i].style.display = "none";
    }

    // Remove the "active" class from all tab links
    const tablinks = document.getElementsByClassName("tablinks");
    for (let i = 0; i < tablinks.length; i++) {
        tablinks[i].classList.remove("active");
    }

    // Show the clicked tab's content
    document.getElementById(tabName).style.display = "block";

    // Add "active" class to the clicked tab link
    event.currentTarget.classList.add("active");
}

function setFormattedContent(containerId, content) {
    document.getElementById(containerId).innerHTML = content;
}

document.getElementById("fileInput").addEventListener("change", function () {
    const file = this.files[0];
    const messageContainer = document.getElementById("uploadMessage");
    if (file) {
        messageContainer.textContent = `Uploaded file: ${file.name}`;
    } else {
        messageContainer.textContent = ""; // Clear the message if no file is selected
    }
});


// Function to simulate loading spinner
function showLoadingSpinner(spinnerId) {
    const spinner = document.getElementById(spinnerId);
    spinner.style.display = 'block';
}

function hideLoadingSpinner(spinnerId) {
    const spinner = document.getElementById(spinnerId);
    spinner.style.display = 'none';
}

// Async function for audio form submission
async function submitAudioForm() {
    const fileInput = document.getElementById('fileInput');
    if (fileInput.files.length === 0) {
        alert('Please upload an audio file.');
        return;
    }

    showLoadingSpinner("loadingAudio");

    const form = document.getElementById("audioForm");
    const formData = new FormData(form);

    try {
        const response = await fetch("/process_audio", {
            method: "POST",
            body: formData,
        });

        const data = await response.json();

        if (response.ok) {
            // Set the raw text directly into the text areas
            const formattedsoap= formatBoldText(data.soap_note|| "No soap note generated.");
            document.getElementById("soapNoteTextAudio").innerHTML = formattedsoap;
            // document.getElementById("soapNoteTextAudio").value = data.soap_note || "Error generating SOAP Note";
            // document.getElementById("generatedTemplateTextAudio").value = data.generated_template || "Error generating template";
            document.getElementById("jsonOutputTextAudio").value = data.json_output || "Error generating JSON output";

            // Ensure the results container is displayed
            document.getElementById("audioResults").style.display = "block";
            // Format and set the Generated Template with bold text
            const formattedTemplate = formatBoldText(data.generated_template || "No template generated.");
            document.getElementById("generatedTemplateTextAudio").innerHTML = formattedTemplate;


        } else {
            alert(data.error || "An error occurred while processing the audio. Please try again.");
        }
    } catch (error) {
        alert("An error occurred while processing the audio. Please try again.");
        console.error(error);
    } finally {
        hideLoadingSpinner("loadingAudio");
        document.getElementById("audioResults").style.display = "block";
    }
}


// Add event listener to handle form submission
document.getElementById("audioForm").addEventListener("submit", function(event) {
    event.preventDefault(); // Prevent normal form submission
    submitAudioForm(); // Trigger the async form submission
});

// Latest update 
async function submitTextForm() {
    showLoadingSpinner("loadingText");

    const form = document.getElementById("textForm");
    const formData = new FormData(form);

    try {
        const response = await fetch("/process_text", {
            method: "POST",
            body: formData,
        });

        const data = await response.json();
        console.log("Response Data:", data); // Debug log

        if (response.ok) {
            // Handle warnings (if the disease doesn't match the requested template)
            if (data.warning) {
                document.getElementById("warningMessage").innerHTML = `
                    <div class="alert alert-warning">${data.warning}</div>
                `;
                document.getElementById("warningMessage").style.display = "block";
            } else {
                document.getElementById("warningMessage").style.display = "none"; // Hide warning if no mismatch
            }
            const formattedsoap= formatBoldText(data.soap_note|| "No soap note generated.");
            document.getElementById("soapNoteTextText").innerHTML = formattedsoap;
    //      document.getElementById("soapNoteTextText").value = data.soap_note || "Error generating SOAP Note";
            document.getElementById("jsonOutputTextText").value = data.json_output || "Error generating JSON output";
            const formattedTemplate = formatBoldText(data.generated_template || "No template generated.");
            document.getElementById("generatedTemplateTextText").innerHTML = formattedTemplate;
        } else {
            alert(data.error || "An error occurred while processing the text. Please try again.");
        }
    } catch (error) {
        alert("An error occurred while processing the text. Please try again.");
        console.error(error);
    } finally {
        hideLoadingSpinner("loadingText");
        document.getElementById("textResultsText").style.display = "block";
    }
}

// Function to convert Markdown to HTML using Showdown.js
// function convertMarkdownToHTML(markdownText) {
//     const converter = new showdown.Converter();
//     return converter.makeHtml(markdownText);
// }

// Add event listener to handle text form submission
document.getElementById("textForm").addEventListener("submit", function(event) {
    event.preventDefault(); // Prevent normal form submission
    submitTextForm(event); // Trigger the async form submission
});


// async function submitTextForm() {
//     showLoadingSpinner("loadingText");

//     const form = document.getElementById("textForm");
//     const formData = new FormData(form);

//     try {
//         const response = await fetch("/process_text", {
//             method: "POST",
//             body: formData,
//         });

//         const data = await response.json();
//         console.log("Response Data:", data); // Debug log

    //     if (response.ok) {
    //         document.getElementById("soapNoteTextText").value = data.soap_note || "Error generating SOAP Note";
    //         document.getElementById("generatedTemplateTextText").value = data.generated_template || "No template generated.";
    //         document.getElementById("jsonOutputTextText").value = data.json_output || "Error generating JSON output";
    //         // Ensure JSON output is displayed as formatted JSON
    //         const formattedJsonOutput = JSON.stringify(data.json_output || { error: "No JSON output provided" }, null, 2);
    //         document.getElementById("jsonOutputTextText").value = formattedJsonOutput;

    //         // Ensure the results container is displayed
    //         // Format and set the Generated Template with bold text
    //         const formattedTemplate = formatBoldText(data.generated_template || "No template generated.");
    //         document.getElementById("generatedTemplateTextText").innerHTML = formattedTemplate;
    //         Convert Markdown to formatted HTML
    //         const formattedTemplate = convertMarkdownToHTML(data.generated_template || "No template generated.");
    //         document.getElementById("generatedTemplateTextText").innerHTML = formattedTemplate;
            
    //     } else {
    //         alert(data.error || "An error occurred while processing the text. Please try again.");
    //     }
    // } catch (error) {
    //     alert("An error occurred while processing the text. Please try again.");
    //     console.error(error);
    // } finally {
    //     hideLoadingSpinner("loadingText");
    //     document.getElementById("textResultsText").style.display = "block";
    // }
// }

// // Function to convert Markdown to HTML using Showdown.js
// function convertMarkdownToHTML(markdownText) {
//     const converter = new showdown.Converter();
//     return converter.makeHtml(markdownText);
// }

// // Add event listener to handle text form submission
// document.getElementById("textForm").addEventListener("submit", function(event) {
//     event.preventDefault(); // Prevent normal form submission
//     submitTextForm(event); // Trigger the async form submission
// });


function formatBoldText(text) {
    if (!text) return "";

    return text
        // Bold text surrounded by double asterisks (e.g., **heading**)
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        // Bold text ending with a colon after double asterisks (e.g., **heading**:)
        .replace(/\*\*(.*?)\*\*:/g, '<strong>$1:</strong>')
        // Bold text that ends with a colon (e.g., heading: and Main complaint:)
        .replace(/(^|\s)([^:\s]+(?:\s[^:\s]+)*:)/g, '$1<strong>$2</strong>')
        // Bold "note:" specifically
        .replace(/\b(Note:)/gi, '<strong>$1</strong>')
        .replace(/\*\*/g, '')                           // Remove stray asterisks
        // Preserve line breaks
        .replace(/\n/g, '<br>');
}

// Variable to track the currently selected option
let currentSelectedOption = null;

// Method from XML audiotosoap

document.addEventListener("DOMContentLoaded", function () {
    let currentSelectedOption = null;

    // Fetch XML file from the static folder
    fetch("/static/templates.xml")
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.text();
        })
        .then(xmlText => {
            let parser = new DOMParser();
            let xmlDoc = parser.parseFromString(xmlText, "application/xml");
            let templates = xmlDoc.getElementsByTagName("template");
            let templateOptionsContainer = document.getElementById("templateOptions");

            // Clear existing options
            templateOptionsContainer.innerHTML = "";

            // Loop through templates and create options dynamically
            for (let i = 0; i < templates.length; i++) {
                let fullText = templates[i].textContent;
                let templateId = templates[i].getAttribute("id");

                // Show only the first 10 words as preview
                let previewText = fullText.split(" ").slice(0, 8).join(" ") + "...";

                let optionDiv = document.createElement("div");
                optionDiv.classList.add("template-option");
                optionDiv.setAttribute("data-template", templateId);
                optionDiv.textContent = previewText;

                // Add event listener to handle template selection
                optionDiv.addEventListener("click", function () {
                    let promptInput = document.getElementById("promptInput");
                    let templateTrigger = document.getElementById("templateTrigger");

                    promptInput.value = fullText; // Set textarea with full template text
                    templateTrigger.textContent = previewText; // Show preview in dropdown button

                    // Hide previously selected option
                    if (currentSelectedOption) {
                        currentSelectedOption.style.display = "block";
                    }
                    this.style.display = "none"; // Hide the selected template
                    currentSelectedOption = this;

                    // Hide the template options after selection
                    templateOptionsContainer.classList.add("hidden");
                });

                templateOptionsContainer.appendChild(optionDiv);
            }
        })
        .catch(error => console.error("Error loading XML:", error));

    // Show template options when clicking the trigger
    document.getElementById("templateTrigger").addEventListener("click", function () {
        document.getElementById("templateOptions").classList.toggle("hidden");
    });
});



// Method from XML texttosoap

document.addEventListener("DOMContentLoaded", function () {
    let currentSelectedOptionText = null;

    // Fetch XML file for TextToSOAP templates
    fetch("/static/templates.xml")
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.text();
        })
        .then(xmlText => {
            let parser = new DOMParser();
            let xmlDoc = parser.parseFromString(xmlText, "application/xml");
            let templates = xmlDoc.getElementsByTagName("template");
            let templateOptionsContainer = document.getElementById("templateOptionsText");

            // Clear existing options
            templateOptionsContainer.innerHTML = "";

            // Loop through templates and create options dynamically
            for (let i = 0; i < templates.length; i++) {
                let fullText = templates[i].textContent;
                let templateId = templates[i].getAttribute("id");

                // Show only the first 10 words as preview
                let previewText = fullText.split(" ").slice(0, 10).join(" ") + "...";

                let optionDiv = document.createElement("div");
                optionDiv.classList.add("template-optionText");
                optionDiv.setAttribute("data-template", templateId);
                optionDiv.textContent = previewText;

                // Add event listener to handle template selection
                optionDiv.addEventListener("click", function () {
                    let promptInput = document.getElementById("promptInputText");
                    let templateTrigger = document.getElementById("templateTriggerText");

                    promptInput.value = fullText; // Set textarea with full template text
                    templateTrigger.textContent = previewText; // Show preview in dropdown button

                    // Hide previously selected option
                    if (currentSelectedOptionText) {
                        currentSelectedOptionText.style.display = "block";
                    }
                    this.style.display = "none"; // Hide the selected template
                    currentSelectedOptionText = this;

                    // Hide the template options after selection
                    templateOptionsContainer.classList.add("hidden");
                });

                templateOptionsContainer.appendChild(optionDiv);
            }
        })
        .catch(error => console.error("Error loading XML:", error));

    // Show template options when clicking the trigger
    document.getElementById("templateTriggerText").addEventListener("click", function () {
        document.getElementById("templateOptionsText").classList.toggle("hidden");
    });
});

function downloadAsPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Get content from the div
    const content = document.getElementById("generatedTemplateTextText").innerHTML;

    // Convert HTML to plain text (preserving line breaks)
    const tempElement = document.createElement("div");
    tempElement.innerHTML = content;
    const text = tempElement.innerText || tempElement.textContent;

    // Add text to PDF
    doc.text(text, 10, 10, { maxWidth: 180 });

    // Save as PDF
    doc.save("template_result.pdf");
}


// JavaScript for Recording
let mediaRecorder;
let audioChunks = [];
let audioBlob;

async function startRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);

        mediaRecorder.onstart = () => {
            document.getElementById("recordingStatus").textContent = "Recording in progress...";
            document.getElementById("startRecording").disabled = true;
            document.getElementById("stopRecording").disabled = false;
        };

        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                audioChunks.push(event.data);
            }
        };

        mediaRecorder.onstop = () => {
            audioBlob = new Blob(audioChunks, { type: "audio/webm" });
            const audioURL = URL.createObjectURL(audioBlob);

            const audioPlayback = document.getElementById("audioPlayback");
            audioPlayback.src = audioURL;
            audioPlayback.style.display = "block";

            document.getElementById("recordingStatus").textContent = "Recording stopped.";
            document.getElementById("startRecording").disabled = false;
            document.getElementById("stopRecording").disabled = true;

            audioChunks = [];
        };

        mediaRecorder.start();
    } catch (error) {
        alert("Error accessing microphone: " + error.message);
    }
}

function stopRecording() {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
        mediaRecorder.stop();
    }
}

// JavaScript for File Upload
function processUploadedFile() {
    const fileInput = document.getElementById("fileInput");
    const file = fileInput.files[0];
    if (file) {
        alert("File uploaded: " + file.name);
        // Further processing can be added here
    } else {
        alert("Please select a file to upload.");
    }
}



// Function to auto-resize textareas based on content
function autoResize(element) {
    element.style.height = 'auto'; // Reset height
    element.style.height = (element.scrollHeight) + 'px'; // Set to scrollHeight
}



