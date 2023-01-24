import React, { Component } from "react";
import exitImage from "../img/menuexit.png";

export default function WithdrawPopUp(props) {

    function handleClick(event) {
        event.preventDefault();
        props.toggle(false);
        props.toggleWords("");
        props.receipt('');
    };

    return (
        <div id="popup">
            <div id="overlay2"></div>
            <div id="message">
                <a target="_blank" rel="noreferrer" href="https://solcitypoker.com/play"><button></button></a>
                <p id="toggle"> Please allow a few moments for the transaction to process. If you haven't received your withdraw after 15 minutes please open a support ticket in the <a target="_blank" rel="noreferrer" href="https://discord.gg/SolCityPokerClub">Discord.</a></p>
                <p id="receipt">{props.sig}</p>
                <p>Your SolScan Transaction:</p>
                <p>{props.words}</p>
                <div id="close">
                    <img src={exitImage} onClick={handleClick} alt="close button"></img>
                    <h3>Please wait for the Tx to appear</h3>
                </div>

            </div>
        </div>
    );

}