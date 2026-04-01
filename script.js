const video = document.getElementById('webcam');
const canvas = document.getElementById('canvas');
const status = document.getElementById('status');
const dhhLabel = document.getElementById('dhh-label');
const context = canvas.getContext('2d');

let model;

// 1. Initialize the Webcam
async function setupWebcam() {
    return new Promise((resolve, reject) => {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(stream => {
                video.srcObject = stream;
                video.addEventListener('loadeddata', resolve);
            })
            .catch(err => {
                status.innerText = "Camera Access Denied";
                reject(err);
            });
    });
}

// 2. Run Detection Loop
async function detectFrame() {
    const predictions = await model.detect(video);
    
    // Clear canvas
    context.clearRect(0, 0, canvas.width, canvas.height);
    
    if (predictions.length > 0) {
        // Sort by highest confidence
        const best = predictions[0];
        const name = best.class.toUpperCase();
        
        // Update the Large Text Label for DHH Users
        dhhLabel.innerText = `I SEE: ${name}`;
        status.innerText = `Detecting: ${name} (${Math.round(best.score * 100)}%)`;

        // Draw Bounding Boxes
        predictions.forEach(prediction => {
            context.beginPath();
            context.rect(...prediction.bbox);
            context.lineWidth = 4;
            context.strokeStyle = '#00ff00';
            context.fillStyle = '#00ff00';
            context.stroke();
            context.fillText(
                `${prediction.class} (${Math.round(prediction.score * 100)}%)`,
                prediction.bbox[0], 
                prediction.bbox[1] > 10 ? prediction.bbox[1] - 5 : 10
            );
        });
    } else {
        dhhLabel.innerText = "Scanning...";
    }

    requestAnimationFrame(detectFrame);
}

// 3. Main Entry Point
async function main() {
    status.innerText = "Loading AI Model (COCO-SSD)...";
    model = await cocoSsd.load();
    status.innerText = "Model Loaded! Starting Camera...";
    
    await setupWebcam();
    status.innerText = "AI Active";
    detectFrame();
}

main();