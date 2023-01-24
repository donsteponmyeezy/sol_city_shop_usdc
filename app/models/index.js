const config = require("../config/config")
const Sequelize = require("sequelize");
const sequelize = new Sequelize(config.DB, config.DB_USER, config.DB_PASSWORD, {
    host: config.DB_HOST,
    dialect: config.dialect,
    operatorsAliases: false,
    pool: {
        max: config.pool.max,
        min: config.pool.min,
        acquire: config.pool.acquire,
        idle: config.pool.idle
    },
    logging: false
})

const db = {}
db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.leaderboards = require("./leaderboard.model.js")(sequelize, Sequelize);
db.wleaderboards = require('./wleaderboards.model')(sequelize, Sequelize);
db.signatures = require("./signature.model.js")(sequelize, Sequelize);

db.deposits = require("./deposit.model.js")(sequelize, Sequelize);
db.swaps = require('./swaps.model')(sequelize, Sequelize);
db.miscDeposits = require('./miscDeposits.model')(sequelize, Sequelize);

db.wallets = require('./wallet.model')(sequelize, Sequelize);
db.nowalletdeposits = require('./nowalletdeposits.model')(sequelize, Sequelize);
db.notransfers = require('./notransfers.model')(sequelize, Sequelize);

db.withdraws = require('./withdraw.model')(sequelize, Sequelize);

module.exports = db;