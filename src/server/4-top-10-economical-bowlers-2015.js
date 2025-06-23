const fs = require("fs");
const csv = require("csv-parser");

const matchIds2015 = [];
const bowlerEconomy = {};

fs.createReadStream("../data/matches.csv")
  .pipe(csv())
  .on("data", (row) => {
    if (row.season === "2015") {
      matchIds2015.push(row.id);
    }
  })
  .on("end", () => {
    fs.createReadStream("../data/deliveries.csv")
      .pipe(csv())
      .on("data", (row) => {
        if (matchIds2015.includes(row.match_id)) {
          const bowler = row.bowler;
          const totalRuns = parseInt(row.total_runs, 10) || 0;
          const wideRuns = parseInt(row.wide_runs, 10) || 0;
          const noBallRuns = parseInt(row.noball_runs, 10) || 0;

          if (!bowlerEconomy[bowler]) {
            bowlerEconomy[bowler] = { runs: 0, balls: 0 };
          }

          bowlerEconomy[bowler].runs += totalRuns;

          if (wideRuns === 0 && noBallRuns === 0) {
            bowlerEconomy[bowler].balls += 1;
          }
        }
      })
      .on("end", () => {
        const economyRates = {};

        for (const bowler in bowlerEconomy) {
          const { runs, balls } = bowlerEconomy[bowler];
          const overs = balls / 6;
          const economy = +(runs / overs).toFixed(2);
          economyRates[bowler] = economy;
        }

        const top10 = Object.entries(economyRates)
          .sort((a, b) => a[1] - b[1])
          .slice(0, 10);

        const top10EconomicalBowlers = {};
        top10.forEach(([bowler, eco]) => {
          top10EconomicalBowlers[bowler] = eco;
        });

        fs.writeFileSync(
          "../public/output/4-top-10-economical-bowlers-2015.json",
          JSON.stringify(top10EconomicalBowlers, null, 2)
        );
      });
  });
