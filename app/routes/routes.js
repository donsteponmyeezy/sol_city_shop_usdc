module.exports = app => {
    const users = require("../controllers/users.controller");
    const deposits = require('../controllers/deposits.controller');
    const withdraws = require('../controllers/withdraws.controller');
    const { retryWithdraw } = require('../controllers/retryWithdraws.controller');
    const retryDeposit = require('../controllers/retryDeposits.controller');
    const { nowalletAssign } = require('../controllers/nowallet.controller');
    
    var router = require("express").Router();

    router.post("/deposits", deposits.deposits);
    router.post('/balances', users.balanceFetch)

    router.post('/withdrawretry', retryWithdraw);
    router.post('/depositretry', retryDeposit.depositRetry);
    router.post('/depositmiscretry', retryDeposit.depositMiscRetry);

    router.post('/account', users.user);
    router.post('/getAddress', nowalletAssign);
    router.post('/withdraw', withdraws.withdraw);
    router.get('/leaderboard', users.leaderboard);
    app.use('/api/nfts', router)
}