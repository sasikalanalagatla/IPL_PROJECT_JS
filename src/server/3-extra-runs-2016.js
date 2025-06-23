const fs = require("fs");
const csv = require("csv-parser");
const extra = {};
const matchId = new Set();
fs.createReadStream("../data/matches.csv").pipe(csv()).on("data", (row) => {
    const year = row.season;
    const id = row.id;
    if (year === "2016") {
        matchId.add(id);
    }
}).on("end", () => {
    fs.createReadStream("../data/deliveries.csv").pipe(csv()).on("data", (row) => {
        const delId = row.match_id;
        if (matchId.has(delId)) {
            const bowlingTeam = row.bowling_team;
            const extraRuns = parseInt(row.extra_runs, 10) || 0;

            if (extra[bowlingTeam]) {
                extra[bowlingTeam] = extra[bowlingTeam] + extraRuns;
            }
            else {
                extra[bowlingTeam] = extraRuns;
            }
        }
    })
        .on("end", () => {
            fs.writeFileSync(
                "../public/output/extraRunsConcededForTeamYear2016.json",
                JSON.stringify(extra, null, 2)
            );
            console.log("Output written to src/server/3-extra-runs-conceded-for-team-year2016");
        });
}
);  