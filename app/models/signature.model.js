module.exports = (sequelize, Sequelize) => {
    const Signatures = sequelize.define("signatures", {
        transaction: {
            type: Sequelize.STRING
        },
        swapTx: {
            type: Sequelize.STRING
        },
        totalSwapped: {
            type: Sequelize.FLOAT
        },
        bamboos: {
            type: Sequelize.FLOAT
        },
        scs: {
            type: Sequelize.FLOAT
        },
        paid: {
            type: Sequelize.INTEGER,
            defaultValue: 0
        }
    }, {
        timestamps: false
    });
    return Signatures;
}