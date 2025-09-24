//dependencies
const express = require('express'); // load the express js framework
const bodyParser = require('body-parser'); //middle ware request body -json




const app = express();
const port = 3000;


app.use(bodyParser.json()) // pareses the json in HTTP request body


//response statement to check the express hitting the db or not
app.listen(port, () => { console.log('server port is up on 3000') })




class ListNode {
    constructor(value) {
        this.value = value;
        this.next = null;
    }
}


class LinkedList {
    constructor() {
        this.head = null;
        this.tail = null;
        this.size = 0;
    }
    
    // append value from the tail
    
    append(value) {
        const node = new ListNode(value);
        if (!this.head) {
            this.head = node;
            this.tail = node;
        }
        else {
            this.tail.next = node;
            this.tail = node;
        }
        this.size += 1;
        return node.value;
    }




    //find the first element that matches the predicate value
    
    find(predicate) {
        let curr = this.head;
        while (curr) {
            if (predicate(curr.value)) {
                return curr.value;
            }
            curr = curr.next;
        }
        return null;
    }

    //convert to array
    toArray(mapper = (v) => v) {
        const arr = [];
        let curr = this.head;
        while (curr) {
            arr.push(mapper(curr.value));
            curr = curr.next;
        }
        return arr;
    }
}

let accountCounter = 110001;


const generateAccountNo = () => (accountCounter++).toString();
//const findAccount=(accountNo)=>accounts.find((account)=>account.accountNo===accountNo)

const findAccount = (accountNo) => {
    let current = accounts.head;
    while (current) {
        if (String(current.value.accountNo) === String(accountNo)) {
        
            return current.value;
        }
        current = current.next;
    }
    return null;
};


const accounts = new LinkedList();


//routes
//create Account
app.post('/createAccount', (req, res) => {
    const { name, email, amount } = req.body;
    if (!name || !email || typeof amount != 'number' || amount < 0 || typeof amount != 'number' || amount < 0) {
        res.status(500).json({ error: 'Invalid Account data' });
    }
    const initialdeposit = amount;
    const accountNo = generateAccountNo();
    const newAccount = { accountNo, name, email, amount, initialdeposit, transactions: new LinkedList() };
    accounts.append(newAccount);
    res.status(200).json({ message: 'Account Created successfully ', accountNo: accountNo })

    res.status(200).json()
})


//get account details
app.get('/getAccount/:accountNo', (req, res) => {
    const { accountNo } = req.params;
    console.log(accounts)
    const account = findAccount(accountNo);
    if (!account) {
        res.status(404).json({ error: 'Accoount not found' });
    }
    //serilize the transactions to an array for an output
    const serialized = {
        accountNo: account.accountNo,
        name: account.name,
        email: account.email,
        amount: account.amount,
        initialdeposit: account.initialdeposit,
        transactions: account.transactions.toArray((t) => ({
            type: t.type,
            from: t.fromAccount,
            to: t.toAccount,
            amount: t.amount,
            date: t.date,
        })),
    };
    return res.status(200).json(serialized);
})

app.get('/viewBalance/:accountNo', (req, res) => {
    const { accountNo } = req.params;
    console.log(accounts)
    const account = findAccount(accountNo);
    if (!account) {
        res.status(404).json({ error: 'Accoount not found' });
    }
    //serilize the transactions to an array for an output
    const serialized = {
        amount: account.amount,
    };
    return res.status(200).json(serialized);
})

//transfer money
app.post('/transferMoney', (req, res) => {

    const { fromAccount, toAccount, amount } = req.body;

    if (!fromAccount || !toAccount || typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({ error: 'Invalid transfer data'});
    }

    const sender = findAccount(fromAccount);
    const receiver = findAccount(toAccount);

    if (!sender) return res.status(404).json({ error: 'Sender account not found' });
    if (!receiver) return res.status(404).json({ error: 'Receiver account not found' });

    if (sender.amount < amount) {
        return res.status(400).json({ error: 'Insufficient balance' });
    }

    // Update amounts
    sender.amount -= amount;
    receiver.amount += amount;

    const timestamp = new Date().toISOString();

    // Record transactions
    sender.transactions.append({
        type: 'DEBIT',
        to: toAccount,
        amount: amount,
        date: timestamp
    });

    receiver.transactions.append({
        type: 'CREDIT',
        from: fromAccount,
        amount: amount,
        date: timestamp
    });

    return res.status(200).json({
        message: 'Transfer successful',
        Balance: sender.amount,
    });
});

//transc history
app.get('/transchist/:accountNo', (req, res) => {
    const { accountNo } = req.params;
    const account = findAccount(accountNo);
    if (!account) {
        res.status(404).json({ error: 'Account not found' });
    }
    const history = account.transactions.toArray((t) => ({
        type: t.type,
        from: t.fromAccount,
        to: t.toAccount,
        amount: t.amount,
        date: t.date
    }));
    res.status(200).json({ transactions: history });
})
