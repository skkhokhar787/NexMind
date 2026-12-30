-- Apply once to existing MySQL databases before deploying the updated User model.
ALTER TABLE users
    MODIFY COLUMN password_hash VARCHAR(255) NULL,
    ADD COLUMN firebase_uid VARCHAR(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
    ADD COLUMN profile_picture TEXT NULL,
    ADD UNIQUE INDEX uq_users_firebase_uid (firebase_uid);
