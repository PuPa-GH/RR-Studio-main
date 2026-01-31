const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'server', 'db.json');
const outPath = path.join(__dirname, 'temp_module.json');

try {
    const data = fs.readFileSync(dbPath, 'utf8');
    const db = JSON.parse(data);
    const m = db.stagingModules.find(x => x.title === 'Nodal assessment' && x.subCategory === 'Head & Neck');

    if (m) {
        fs.writeFileSync(outPath, JSON.stringify(m, null, 2));
        console.log("Module saved to temp_module.json (" + m.id + ")");
    } else {
        console.log("Module not found");
    }

} catch (e) {
    console.error("Error:", e);
}
