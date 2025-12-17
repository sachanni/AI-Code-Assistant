console.log("Starting long-running loop (use Stop to cancel)...");

let count = 0;
const interval = setInterval(() => {
    count++;
    console.log(`Tick ${count}...`);
    
    if (count >= 20) {
        clearInterval(interval);
        console.log("Finished!");
    }
}, 500);
