const config = require('../../config/config');

exports.creditAccountChips = async function (user, amountPaid, amountCredited, type) {
    const dataFetch = await fetch('https://game.solcitypc.app/Login?' + new URLSearchParams({
        username: config.Account,
        password: config.accInfo,
        skin: 'SolCity'
    })).then(response => response.json())
    const sesh = dataFetch.SessionId;

    const result = await fetch('https://game.solcitypc.app/Deposit?' + new URLSearchParams({
        sessionId: sesh,
        username: user,
        amount: amountCredited,
        Currency: 'Euro'
    })).then(response => response.json())

    await fetch('https://discordapp.com/api/webhooks/996289472482246716/cjcCYFKxcJm97lIlUtgtygI4Jg6lpc4dFu4EFtoj-U8kCVWrzYl9dfs5ibpwFxSEtQfv', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content: "Deposit of " + amountPaid.toFixed(2) + "  " + type + ' For ' + amountCredited + ' USDC by ' + user})
    });

    return result.ConfirmationId;
}

exports.creditAccountUsdc = async function (user, amount) {
    const dataFetch = await fetch('https://game.solcitypc.app/Login?' + new URLSearchParams({
        username: config.Account,
        password: config.accInfo,
        skin: 'SolCity'
    })).then(response => response.json())
    const sesh = dataFetch.SessionId;

    const result = await fetch('https://game.solcitypc.app/Deposit?' + new URLSearchParams({
        sessionId: sesh,
        username: user,
        amount: amount.toFixed(2),
        Currency: 'Euro'
    })).then(response => response.json())

    await fetch('https://discordapp.com/api/webhooks/996289472482246716/cjcCYFKxcJm97lIlUtgtygI4Jg6lpc4dFu4EFtoj-U8kCVWrzYl9dfs5ibpwFxSEtQfv', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content: "Deposit of " + amount.toFixed(2) + "  USDC by " + user })
    });

    return result.ConfirmationId;
}

exports.creditAccountMisc = async function (user, amount, type) {
    const dataFetch = await fetch('https://game.solcitypc.app/Login?' + new URLSearchParams({
        username: config.Account,
        password: config.accInfo,
        skin: 'SolCity'
    })).then(response => response.json())
    const sesh = dataFetch.SessionId;

    const result = await fetch('https://game.solcitypc.app/Deposit?' + new URLSearchParams({
        sessionId: sesh,
        username: user,
        amount: amount.toFixed(2),
        Currency: type === 'HAY' ? 'USD' : 'Ethereum'
    })).then(response => response.json())

    await fetch('https://discordapp.com/api/webhooks/996289472482246716/cjcCYFKxcJm97lIlUtgtygI4Jg6lpc4dFu4EFtoj-U8kCVWrzYl9dfs5ibpwFxSEtQfv', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content: "Deposit of " + amount.toFixed(2) + "  " + type + ' By ' + user})
    });

    return result.ConfirmationId;
}

exports.creditTicket = async function (user, type) {
    await fetch('https://game.solcitypc.app/api/ticket/give', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                     ApiKey: config.solcitybb,
                      Username: user,
                       TicketId: type === '110' ? 24 : 26
                     })
            }).then(response => response.json()).then(final => console.log(final));

            await fetch('https://discordapp.com/api/webhooks/996289472482246716/cjcCYFKxcJm97lIlUtgtygI4Jg6lpc4dFu4EFtoj-U8kCVWrzYl9dfs5ibpwFxSEtQfv', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ content: user + " Redeemed one token for tournament ticket: " + type })
            });
        return parseInt(type)
}