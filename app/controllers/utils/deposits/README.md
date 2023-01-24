All Deposits Flow Through the /deposit Endpoint

Control goes to functions for Sol, USDC, SPLTokens(Dust, Forge), Hay, DSR, and Tournament Tickets
SPL Tokens Import the decodeTransferInstruction function to read Transaction Data
Sol Deposits Decode Transaction Instructions with System Program

Ingame Table Currencies
Labeled In The API as Euro??? 

Sol Deposits need to be swapped by the cron job
Uses solDeposit and creditAccountChips functions

USDC Deposits Do not need to be swapped however need their fee taxed by the cron job
Uses usdcDeposit and creditAccountUsdc

SPLTokens Need to be swapped by the cron job and their related data is stored in the data.js file
Uses tokenDeposit and creditAccountChips functions

MiscDeposits Are For Tournaments Only as of Now and are not swapped

Hay is labeled as USD??? and is not taxed
DSR is labeled as Ethereum??? and is taxed on deposit not withdraw
Uses miscDeposit and creditAccountMisc functions

Tickets are for 1 to 1 tournament entries and are not currencies. No swaps or tax
Current Tournament tickets are for 110 and 1100
Uses miscDeposit and creditAccountTicket functions
