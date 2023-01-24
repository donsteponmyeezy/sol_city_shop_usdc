module.exports = (sequelize, Sequelize) => {
    const MiscDeposits = sequelize.define("miscDeposits", {
        signature: {
            type: Sequelize.STRING
        },
        user: {
            type: Sequelize.STRING
        },
        wallet: {
            type: Sequelize.STRING
        },
        paid: {
            type: Sequelize.INTEGER,
            defaultValue: 0
        },
        amount: {
            type: Sequelize.FLOAT,
        },
        type: {
            type: Sequelize.STRING,
        },
        confirmation: {
            type: Sequelize.INTEGER
        },
        time: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW,
          }
    }, {
        timestamps: false
    });
    
    return MiscDeposits;
}