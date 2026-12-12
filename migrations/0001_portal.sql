CREATE TABLE IF NOT EXISTS proposals (
    browser_id TEXT NOT NULL,
    id TEXT NOT NULL,
    fingerprint TEXT NOT NULL,
    team TEXT NOT NULL,
    projectUrl TEXT NOT NULL,
    videoUrl TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
    PRIMARY KEY (browser_id, id),
    UNIQUE (browser_id, fingerprint)
);

CREATE TABLE IF NOT EXISTS receipts (
    browser_id TEXT NOT NULL,
    id TEXT NOT NULL,
    proposalId TEXT NOT NULL,
    team TEXT NOT NULL,
    projectUrl TEXT NOT NULL,
    videoUrl TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    PRIMARY KEY (browser_id, id),
    UNIQUE (browser_id, proposalId),
    FOREIGN KEY (browser_id, proposalId) REFERENCES proposals (browser_id, id)
);
