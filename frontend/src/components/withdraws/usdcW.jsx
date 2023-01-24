import React, { useState, useEffect } from "react";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { PublicKey } from '@solana/web3.js';
import { getAssociatedTokenAddress, getAccount } from "@solana/spl-token";
import WithdrawPopUp from '../withdrawPopup';

export default function WithdrawUSDC(props) {
    const [input, setInput] = useState(0);
    const [words, setWords] = useState('');
    const [seen, setSeen] = useState(false);
    const [account, setAccount] = useState(false);
    const [tokenAccount, setTokenAccount] = useState('');
    const { publicKey } = useWallet();
    const { connection } = useConnection();
    const [receipt, setReceipt] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const usdcMint = new PublicKey('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');
                const userTokenAccount = await getAssociatedTokenAddress(usdcMint, publicKey);
                await getAccount(connection, userTokenAccount)
                    .then(() => {
                        setAccount(true);
                        setTokenAccount(userTokenAccount.toString());
                    })
                    .catch(() => setTokenAccount(userTokenAccount.toString()));

            } catch (e) {
                setWords('Error Getting USDC Balance');
            }
        }

        fetchData().catch(console.error);
    }, [publicKey]);

    async function handleWithdraw(event) {
        event.preventDefault();
        try {
            if (input <= 0) {
                const e = new Error('Invalid Amount');
                e.name = 'InputError';
                throw e;
            }

            if (input > props.balances.usdc) {
                const e = new Error('Not Enough Funds');
                e.name = 'InputError';
                throw e;
            }
            const response = await fetch("http://localhost:3001/api/nfts/withdraw", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    type: 'USDC',
                    data: {
                        user: props.user,
                        wallet: publicKey.toString(),
                        amount: input,
                        session: props.session,
                        account: account,
                        tokenAccount: tokenAccount,
                    }
                })
            });
            if (!response.ok) {
                const e = new Error("Some error occurred while depositing");
                e.name = 'UsdcDepositError';
                throw e;
            }

            const data = await response.json();
            setReceipt(data.signature)
            setWords("You've withdraw " + input + " USDC.");
            props.setBalances({...props.balances, usdc: props.balances.usdc - data.newBalance});
        } catch (e) {
            console.log(e);
            e.name.includes('UsdcDepositError') ? setWords(e.message) :
                e.name.includes('InputError') ? setWords(e.message) :
                    setWords('Error Processing Request');
        }
    }


    return (
        <div>
            <form onSubmit={(event) => {
                setSeen(true);
                setWords('Loading...');
                handleWithdraw(event);
            }} style={{
                display: "flex",
                flexDirection: "column",
                position: "relative",
                zIndex: "2",
                alignItems: "center",
                margin: "30px"
            }}>
                <p className="rel">$USDC Available To Withdraw: {props.balances.usdc}</p>
                <label style={{ margin: " 0 10px 12px" }} htmlFor="uname">Enter the total amount of <span className="primary-text">Chips</span> you are withdrawing</label>
                <input style={{
                    borderRadius: "5px",
                    border: "none",
                    margin: "0 10px 12px"
                }} type="text" inputMode="decimal" id="unum" name="unum" value={input}
                    onChange={(e) => setInput(e.target.value)}
                />

                <input disabled={seen} style={{
                    borderRadius: "5px",
                    border: "none"
                }}
                    id="dep-btn" className='btn-grad' type="submit"
                    value={seen ? "Processing" : "USDC"}
                />
            </form>
            {seen ? <WithdrawPopUp toggle={setSeen} toggleWords={setWords} receipt={setReceipt} words={words} sig={receipt} />
                 : null}
        </div>
    )
}
