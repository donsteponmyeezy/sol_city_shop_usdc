module.exports = (sequelize, Sequelize) => {
    const Leaderboards = sequelize.define("leaderboards", {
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
    return Leaderboards;
}