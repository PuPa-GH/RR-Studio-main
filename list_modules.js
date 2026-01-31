const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'server', 'db.json');
try {
    const data = fs.readFileSync(dbPath, 'utf8');
    const db = JSON.parse(data);
    const modules = db.stagingModules || [];

    console.log("Total modules:", modules.length);

    modules.forEach(m => {
        console.log(`Module ID: ${m.id}, Title: "${m.title}", ParentID: ${m.parentModuleId || 'None'}`);
        if (m.tabName) console.log(`   - TabName: "${m.tabName}"`);
    });

} catch (e) {
    console.error("Error reading db:", e);
}
