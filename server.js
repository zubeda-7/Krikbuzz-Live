
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
require("dotenv").config();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const match = {
  id: "demo",
  name: "India vs Australia",
  status: "LIVE",
  innings: 1,
  runs: 125,
  wickets: 3,
  legalBalls: 92,
  seq: 0,
  balls: []
};

function getScore() {
  const overs = Math.floor(match.legalBalls / 6);
  const remaining = match.legalBalls % 6;

  const runRate = match.legalBalls === 0
    ? "0.00"
    : (match.runs / (match.legalBalls / 6)).toFixed(2);

  return {
    runs: match.runs,
    wickets: match.wickets,
    overs: `${overs}.${remaining}`,
    runRate
  };
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/matches", (req, res) => {
  res.json({
    matches: [{
      id: match.id,
      name: match.name,
      status: match.status,
      innings: match.innings,
      score: getScore()
    }]
  });
});

app.get("/api/matches/:id", (req, res) => {
  if (req.params.id !== match.id) {
    return res.status(404).json({ error: "Match not found" });
  }

  res.json({
    ...match,
    balls: undefined,
    score: getScore()
  });
});

app.get("/api/matches/:id/balls", (req, res) => {
  if (req.params.id !== match.id) {
    return res.status(404).json({ error: "Match not found" });
  }

  const since = Math.max(0, Number(req.query.since) || 0);

  res.json({
    balls: match.balls.filter(ball => ball.seq > since)
  });
});

function generateBall() {
  if (match.wickets >= 10) return null;

  const outcomes = [
    { runs: 0, legal: true },
    { runs: 1, legal: true },
    { runs: 2, legal: true },
    { runs: 3, legal: true },
    { runs: 4, legal: true },
    { runs: 6, legal: true },
    { runs: 0, wicket: true, legal: true },
    { runs: 1, extra: "wide", legal: false },
    { runs: 1, extra: "no-ball", legal: false }
  ];

  const outcome = outcomes[
    Math.floor(Math.random() * outcomes.length)
  ];

  const ball = {
    matchId: match.id,
    seq: ++match.seq,
    innings: match.innings,
    over: Math.floor(match.legalBalls / 6) + 1,
    ball: (match.legalBalls % 6) + 1,
    runs: outcome.runs,
    wicket: Boolean(outcome.wicket),
    legal: outcome.legal,
    extra: outcome.extra || null,
    createdAt: new Date().toISOString()
  };

  match.runs += ball.runs;

  if (ball.wicket) match.wickets++;
  if (ball.legal) match.legalBalls++;

  ball.score = getScore();
  match.balls.push(ball);

  io.to(match.id).emit("ball", {
    type: "ball",
    ...ball
  });

  return ball;
}

app.post("/api/matches/:id/simulate", (req, res) => {
  if (req.params.id !== match.id) {
    return res.status(404).json({ error: "Match not found" });
  }

  const ball = generateBall();

  if (!ball) {
    return res.status(400).json({ error: "Innings completed" });
  }

  res.json({
    message: "Delivery generated",
    ball
  });
});

io.on("connection", (socket) => {
  const matchId = socket.handshake.query.matchId || "demo";

  if (matchId !== match.id) {
    socket.disconnect(true);
    return;
  }

  const since = Math.max(
    0,
    Number(socket.handshake.query.since) || 0
  );

  socket.join(matchId);

  const latestSeq = match.seq;

  match.balls
    .filter(ball => ball.seq > since && ball.seq <= latestSeq)
    .forEach(ball => {
      socket.emit("ball", { type: "ball", ...ball });
    });

  console.log("Fan connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Fan disconnected:", socket.id);
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Krikbuzz Live running at http://localhost:${PORT}`);
});
