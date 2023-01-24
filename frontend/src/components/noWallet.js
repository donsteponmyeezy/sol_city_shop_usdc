import React, { useEffect, useState } from "react";
import ActionBar from "./actionBar";

export default async function NoWallet() {

    const [guest, setGuest] = useState("");
    const [proceed, setProceed] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const guestWallet = await fetch("https://localhost:3001/api/nfts/getAddress").then(data => data.json());
                console.log(guestWallet);
                setGuest(guestWallet.data.address.toString());
            } catch (error) {
                setGuest("Error Generating Public Key");
            }
        }

        fetchData();
    }, [])

    return (
        <div>
            <div>
            <div>
                <p>Your address is:</p>
                <p>{guest}</p>
                <p>Click below to continue.</p>
            </div>
            <button type="button" onClick={() => setProceed(true)}>Continue</button>
        </div>
        {proceed ? <ActionBar /> : null}
        </div>
    )
}