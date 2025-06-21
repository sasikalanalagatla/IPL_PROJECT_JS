const fs = require("fs");
const csv = require("csv-parser");

const matchesPerYear = {};

fs.createReadStream("../data/matches.csv")
    .pipe(csv())
    .on("data", (row) => {
        const season = row.season;
        
        if (matchesPerYear[season]) {
            matchesPerYear[season]++;
        } else {
            matchesPerYear[season] = 1;
        }
    })
    .on("end", () => {
        fs.writeFileSync(
            "../public/output/matchesPerYear.json",
            JSON.stringify(matchesPerYear, null, 2)
        );
    });
