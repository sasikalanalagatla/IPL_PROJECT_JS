const fs = require("fs");
const csv = require("csv-parser");

const matchesWonPerTeam = {};

fs.createReadStream("../data/matches.csv")
    .pipe(csv())
    .on("data", (row) => {

        const season = row.season;
        const winner = row.winner;

        if (!winner) {
            return;
        }
        if (!matchesWonPerTeam[season]) {
            matchesWonPerTeam[season] = {};
        }
        if (!matchesWonPerTeam[season][winner]) {
            matchesWonPerTeam[season][winner] = 0;
        }
        matchesWonPerTeam[season][winner]++;
    })
    .on("end", () => {
        fs.writeFileSync(
            "../public/output/matchesWonPerTeamPerYear.json",
            JSON.stringify(matchesWonPerTeam, null, 2)
        );
        console.log("Output written to matchesWonPerTeamPerYear.json");
    });
