module.exports = (sequelize, Sequelize) => {
    const Swaps = sequelize.define("swaps", {
        user: {
            type: Sequelize.STRING
        },
        type: {
            type: Sequelize.STRING
        },
        signature: {
            type: Sequelize.STRING,
        },
        swapAmount: {
            type: Sequelize.FLOAT,
        },
        paid: {
            type: Sequelize.INTEGER,
            defaultValue: 0
        },
        time: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW,
        },
        bamboo: {
            type: Sequelize.FLOAT,
        },
        sc: {
            type: Sequelize.FLOAT,
        },
    }, {
        timestamps: false
    });
    return Swaps;
}