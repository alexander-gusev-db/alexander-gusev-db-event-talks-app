const fs = require('fs');
const path = require('path');

const talksData = JSON.parse(fs.readFileSync(path.join(__dirname, 'talks.json'), 'utf8'));
const htmlTemplate = fs.readFileSync(path.join(__dirname, 'src', 'index.html'), 'utf8');
const cssContent = fs.readFileSync(path.join(__dirname, 'src', 'style.css'), 'utf8');
const jsContent = fs.readFileSync(path.join(__dirname, 'src', 'script.js'), 'utf8');

function formatTime(date) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function generateScheduleHtml(talks) {
    let scheduleHtml = '';
    let currentTime = new Date();
    currentTime.setHours(10, 0, 0, 0); // Start at 10:00 AM

    const scheduleItems = [];

    // Add talks and breaks
    for (let i = 0; i < talks.length; i++) {
        const talk = talks[i];
        const endTime = new Date(currentTime.getTime() + talk.duration * 60 * 1000);

        scheduleItems.push({
            type: 'talk',
            talk: talk,
            startTime: formatTime(currentTime),
            endTime: formatTime(endTime)
        });

        currentTime = endTime;

        // Add 10 minute break after each talk, except the last one
        if (i < talks.length - 1) {
            scheduleItems.push({
                type: 'break',
                name: 'Transition Break',
                startTime: formatTime(currentTime),
                endTime: formatTime(new Date(currentTime.getTime() + 10 * 60 * 1000))
            });
            currentTime = new Date(currentTime.getTime() + 10 * 60 * 1000);
        }

        // Insert lunch break after the 3rd talk
        if (i === 2) {
            scheduleItems.push({
                type: 'break',
                name: 'Lunch Break',
                startTime: formatTime(currentTime),
                endTime: formatTime(new Date(currentTime.getTime() + 60 * 60 * 1000)) // 1 hour lunch
            });
            currentTime = new Date(currentTime.getTime() + 60 * 60 * 1000);
        }
    }

    scheduleItems.forEach(item => {
        if (item.type === 'talk') {
            scheduleHtml += `
            <div class="talk-card" data-category="${item.talk.category.map(c => c.toLowerCase()).join(' ')}">
                <div class="time">${item.startTime} - ${item.endTime}</div>
                <h2>${item.talk.title}</h2>
                <div class="speakers">Speakers: ${item.talk.speakers.join(', ')}</div>
                <div class="category">Categories: ${item.talk.category.map(c => `<span>${c}</span>`).join('')}</div>
                <div class="description">${item.talk.description}</div>
            </div>
            `;
        } else {
            scheduleHtml += `
            <div class="break-card">
                <div class="time">${item.startTime} - ${item.endTime}</div>
                <h2>${item.name}</h2>
            </div>
            `;
        }
    });

    return scheduleHtml;
}

const finalScheduleHtml = generateScheduleHtml(talksData);

let finalHtml = htmlTemplate
    .replace('<!-- Styles will be injected here by the build script -->', `<style>${cssContent}</style>`)
    .replace('<!-- Schedule will be injected here by the build script -->', finalScheduleHtml)
    .replace('<!-- Scripts will be injected here by the build script -->', `<script>${jsContent}</script>`);

fs.writeFileSync(path.join(__dirname, 'dist', 'index.html'), finalHtml, 'utf8');

console.log('Successfully built dist/index.html');
