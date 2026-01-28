import { exec } from 'child_process';
import path from 'path';


function launchRecorder(url, fileName) {
    const outputPath = path.join(__dirname, fileName);
    const command = `npx playwright codegen --channel=chrome --target javascript --output ${outputPath} ${url}`;

    const recorder = exec(command);
    recorder.stdout.on('data', (data) => {
        console.log(data);
    });

    recorder.stderr.on('data', (data) => {
        console.error(`Error: ${data}`);
    });
    recorder.on('close', (code) => {
        if (code === 0) {
            console.log(`Playwright codegen completed. Output saved to ${outputPath}`);
        } else {
            console.error(`Playwright codegen failed with code ${code}`);
        }
    });
}

// Example usage
launchRecorder('https://example.com', 'playwright-codegen.js');