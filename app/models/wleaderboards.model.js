module.exports = (sequelize, Sequelize) => {
    const WLeaderboards = sequelize.define("wleaderboards", {
        player: {
            type: Sequelize.STRING
        },
        rake: {
            type: Sequelize.STRING
        },
        level: {
            type: Sequelize.STRING
        },
        rakeback: {
            type: Sequelize.STRING
        },
    }, {
        timestamps: false,
    
    })
    return WLeaderboards;
}