module.exports = (sequelize, Sequelize) => {
    const NoTransfers = sequelize.define("notransfers", {
        user: {
            type: Sequelize.STRING
        },
        wallet: {
            type: Sequelize.STRING
        },
        amount: {
            type: Sequelize.FLOAT,
        },
        signature: {
            type: Sequelize.STRING
        },
        time: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW,
          }
    }, {
        timestamps: false
    });
    return NoTransfers;
}