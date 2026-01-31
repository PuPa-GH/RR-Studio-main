const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'server', 'db.json');
const outPath = path.join(__dirname, 'temp_search_result.json');

function searchRecursive(obj, pathStr) {
    if (!obj) return;
    if (typeof obj === 'string') {
        if (obj.toLowerCase().includes('remarkable')) {
            console.log(`Found "${obj}" at ${pathStr}`);
        }
    } else if (Array.isArray(obj)) {
        obj.forEach((item, index) => searchRecursive(item, `${pathStr}[${index}]`));
    } else if (typeof obj === 'object') {
        if (obj.label && obj.label.toLowerCase().includes('remarkable')) {
            console.log(`Found label "${obj.label}" at ${pathStr} (ID: ${obj.id})`);
            // If found, try to dump the parent module
            if (pathStr.includes('stagingModules')) {
                const match = pathStr.match(/stagingModules\[(\d+)\]/);
                if (match) {
                    console.log(`Parent Module Index: ${match[1]}`);
                }
            }
        }
        Object.keys(obj).forEach(key => searchRecursive(obj[key], `${pathStr}.${key}`));
    }
}

try {
    const data = fs.readFileSync(dbPath, 'utf8');
    const db = JSON.parse(data);
    console.log("Searching DB...");
    searchRecursive(db, 'db');
} catch (e) {
    console.error(e);
}
