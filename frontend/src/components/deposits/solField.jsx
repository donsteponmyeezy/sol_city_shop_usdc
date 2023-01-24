import React, { useState, useEffect } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram, Transaction, LAMPORTS_PER_SOL } from '@solana/web3.js';
import base58 from 'bs58';
import PopUp from '../Popup';

export default function SolDepositField(props) {
    const [input, setInput] = useState(0);
    const [solPrice, setSolPrice] = useState(0);
    const [solBalance, setSOL] = useState(0);
    const [words, setWords] = useState("");
    const [receipt, setReceipt] = useState('');
    const [seen, setSeen] = useState(false);
    const { publicKey, signTransaction } = useWallet();
    const { connection } = useConnection();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const solData = await fetch("https://price.jup.ag/v1/price?id=So11111111111111111111111111111111111111112").then(data => data.json());
                console.log(solData);
                setSolPrice(solData.data.price.toFixed(3))
                const sol = await connection.getBalance(publicKey) / LAMPORTS_PER_SOL;
                setSOL(sol.toFixed(3));
            } catch (e) {
                setWords('Error Getting Sol Balance');
            }
        }
        fetchData().catch(console.error);
    }, [publicKey])

    async function handleDeposit(event) {
        event.preventDefault();
        try {
            if (input <= 0) {
                const e = new Error('Invalid Amount');
                e.name = 'InputError';
                throw e;
            }

            const transaction = new Transaction().add(
                SystemProgram.transfer({
                    fromPubkey: publicKey,
                    toPubkey: new PublicKey('3vB779YqaCKmpH6NMFUp8WVV7DzUFb8KZSzZR4R21U93'),
                    lamports: input * 1000000000,
                }));

            const recentBlockhash = await connection.getLatestBlockhash();
            transaction.recentBlockhash = recentBlockhash.blockhash;
            transaction.feePayer = publicKey;
            await signTransaction(transaction);
            const serialized = transaction.serialize();
            const encodedTransaction = base58.encode(serialized);

            const response = await fetch("http://localhost:3001/api/nfts/deposits", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    transaction: encodedTransaction,
                    user: props.username,
                    wallet: publicKey.toString(),
                    price: input,
                    type: "SOL",
                })
            });

            if (!response.ok) {
                const e = new Error("Some error occurred while depositing");
                e.name = 'SolDepositError';
                throw e;
            }

            const data = await response.json();
            setReceipt(transaction.signature);
            setWords("You've deposited " + input + " SOL.");
            props.setBalances({...props.balances, usdc: props.balances.usdc + data.newBalance});
        } catch (e) {
            console.log(e);
            e.name.includes('SolDepositError') ? setWords(e.message) :
                e.name.includes('InputError') ? setWords(e.message) :
                    setWords('Error Processing Request');
        }
    }

    return (
        <div>
            <form onSubmit={(event) => {
                setSeen(true);
                setWords('Loading...');
                handleDeposit(event);
            }} style={{
                display: "flex",
                flexDirection: "column",
                position: "relative",
                zIndex: "2",
                alignItems: "center",
                margin: "30px"
            }}>
                <p>{props.balances.usdc}</p>
                <p className="rel">$SOL Available To Deposit: {solBalance}</p>
                <label style={{ margin: " 0 10px 12px" }} htmlFor="uname">Enter the total amount of <span className="primary-text">$SOL</span> you are depositing</label>
                <p>SOL deposits are currently estimated to be worth {solPrice} Chips per 1 Sol</p>
                <p>The exact amount your account will be credited could be different due to market updates</p>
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
                    value={seen ? "Processing" : "Deposit"}
                />
            </form>
            {seen ? <PopUp toggle={setSeen} toggleWords={setWords} receipt={setReceipt} words={words} sig={receipt} /> : null}
        </div>
    )
}