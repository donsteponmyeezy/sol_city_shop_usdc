import React, { useState, useEffect } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { PublicKey, Transaction } from '@solana/web3.js';
import { createTransferInstruction, TOKEN_PROGRAM_ID, getAssociatedTokenAddress } from '@solana/spl-token';
import PopUp from '../Popup';
import base58 from 'bs58';

export default function UsdcDepositField(props) {
    const [input, setInput] = useState(0);
    const [usdcBalance, setUsdcBalance] = useState(0);
    const [usdcAccount, setUsdcAccount] = useState();
    const [words, setWords] = useState("");
    const [receipt, setReceipt] = useState('');
    const [seen, setSeen] = useState(false);
    const { publicKey, signTransaction } = useWallet();
    const { connection } = useConnection();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const usdcmint = new PublicKey('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');
                const userTokenAccount = await getAssociatedTokenAddress(usdcmint, publicKey);
                await connection.getTokenAccountBalance(userTokenAccount)
                    .then(data => {
                        setUsdcBalance(data.value.uiAmount);
                        setUsdcAccount(userTokenAccount);
                    })
                    .catch(() => setUsdcAccount(userTokenAccount))
            } catch (e) {
                setWords('Error Getting USDC Balance');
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
                createTransferInstruction(
                    usdcAccount,
                    new PublicKey('7RHMmjVWGJpJWGQtMea5dutx8VWcxQC4QNU5k7DLp5PM'),
                    publicKey,
                    input * 1000000,
                    [],
                    TOKEN_PROGRAM_ID
                )
            );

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
                    type: "USDC",
                })
            });
            if (!response.ok) {
                const e = new Error("Some error occurred while depositing");
                e.name = 'UsdcDepositError';
                throw e;
            }

            const data = await response.json();
            setReceipt(data.signature)
            setWords("You've deposited " + input + " USDC.");
            props.setBalance({...props.balances, usdc: props.balances.usdc + data.newBalance});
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
                handleDeposit(event);
            }} style={{
                display: "flex",
                flexDirection: "column",
                position: "relative",
                zIndex: "2",
                alignItems: "center",
                margin: "30px"
            }}>
                <p className="rel">$USDC Available To Deposit: {usdcBalance}</p>
                <label style={{ margin: " 0 10px 12px" }} htmlFor="uname">Enter the total amount of <span className="primary-text">$USDC</span> you are depositing</label>
                <p>USDC deposits are always 1 chip per 1 USDC </p>
                <p>Deposits are credited to your account in minutes, and you can begin playing cards.</p>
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