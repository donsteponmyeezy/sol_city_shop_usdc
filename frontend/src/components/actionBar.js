import React, { useState, useEffect } from "react";
import Withdraw from "./account/withdraw";
import Account from "./account/account";
import DepositField from "./account/deposit";
import Tickets from './account/tickets';

export default function ActionBar(props) {
    const [formField, setFormField] = useState(0);
    const [balances, setBalances] = useState({});
    const [words, setWords] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const balanceFetch = await fetch('http://localhost:3001/api/nfts/balances', {
                    method: 'POST',
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        session: props.sesh,
                        user: props.user,
                    })
                }).then(data => data.json())
                
                setBalances(balanceFetch.balances)

            } catch (e) {
                setWords('Error Getting Balance');
            }
        }

        fetchData().catch(console.error);
    }, [])

    let fields;
    let button1 = <button className="btn-grad" onClick={() => setFormField(0)}>Deposit</button>;
    let button2 = <button className="btn-grad" onClick={() => setFormField(1)}>Withdraw</button>;
    let button3 = <button className="btn-grad" onClick={() => setFormField(2)}>Account</button>;
    let button4 = <button className="btn-grad" onClick={() => setFormField(3)}>Tickets</button>;

    switch (formField) {
        case 0:
            fields = <DepositField user={props.user} balances={balances} setBalances={setBalances}/>;
            button1 = <button className="btn-grad active" onClick={() => setFormField(0)}>Deposit</button>;
            break;

        case 1:
            fields = <Withdraw user={props.user} session={props.sesh} balances={balances} setBalances={setBalances}/>;
            button2 = <button className="btn-grad active" onClick={() => setFormField(1)}>Withdraw</button>;
            break;

        case 2:
            fields = <Account user={props.user} balances={balances} />;
            button3 = <button className="btn-grad active" onClick={() => setFormField(2)}>Account</button>;
            break;

        case 3:
            fields = <Tickets user={props.user} />;
            button4 = <button className="btn-grad active" onClick={() => setFormField(3)}>Tickets</button>;
            break;
    }

    return (
        <div>
            <div id="action-buttons">
                {button1}
                {button2}
                {button3}
                {button4}
            </div>
            {fields}
        </div>
    )
}
