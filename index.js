const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 3000;
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();


app.use(cors());
app.use(express.json());



const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@devcluster.k7riodd.mongodb.net/?appName=DevCluster`;
// const uri =
//   "mongodb+srv://simpleDBuser:Cs7ELjrvqK9UCJxz@devcluster.k7riodd.mongodb.net/?appName=DevCluster";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    const db = client.db("smartDB");
    const productCollection = db.collection("products");
    const bidCollection = db.collection("bids");
    const userCollection = db.collection("users");

    // product API ---------------------------------------------------

    //   post ----
    app.post("/products", async (req, res) => {
      const newProduct = req.body;
      const result = await productCollection.insertOne(newProduct);
      res.send(result);
    });

    // latest-products
    app.get("/latest-products", async (req, res) => {
      const cursor = productCollection.find().sort({ created_at: -1 }).limit(6);
      const result = await cursor.toArray();
      res.send(result);
    });

    //   update ----

    app.patch("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const body = req.body;
      const update = {
        $set: {
          name: body.name,
          price: body.price,
        },
      };
      const option = {};
      const result = await productCollection.updateOne(query, update, option);
      res.send(result);
    });

    //   find all ----

    // app.get("/products", async (req, res) => {
    //     const projectFields = { title: 1, price_min: 1, price_max: 1, image: 1 };
    //     const cursor = productCollection
    //       .find()
    //       .sort({ price_min: -1 })
    //       .skip(3)
    //       .limit(3)
    //       .project(projectFields);
    //   const cursor = productCollection.find();
    //   const result = await cursor.toArray();
    //   res.send(result);
    // });

    //   find by email ----
    app.get("/products", async (req, res) => {
      const email = req.query.email;
      const query = {};
      if (email) {
        query.email = email;
      }
      const cursor = productCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    //   find one ----
    app.get("/products/:id", async (req, res) => {
      const id = req.params.id;
      const filter = { _id: id };
      const result = await productCollection.findOne(filter);
      res.send(result);
    });

    //   delete -----
    app.delete("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productCollection.deleteOne(query);
      res.send(result);
    });

    // bids related api ------------------------------------------------

    // post --
    app.post("/bids", async (req, res) => {
      const newBid = req.body;
      const result = await bidCollection.insertOne(newBid);
      res.send(result);
    });

    // find by email --

    app.get("/bids", async (req, res) => {
      const email = req.query.email;
      const query = {};
      if (email) {
        query.buyer_email = email;
        if (email !== req.token_email) {
          return res.status(403).send({ message: "access forbidden" });
        }
      }
      const cursor = bidCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    // app.get("/bids", async (req, res) => {
    //   const email = req.query.email;
    //   const query = {};
    //   if (email) {
    //     query.buyer_email = email;
    //   }
    //   const cursor = bidCollection.find(query);
    //   const result = await cursor.toArray();
    //   res.send(result);
    // });

    // // ph wrong code --
    // app.get("/bids", async (req, res) => {
    //   const query = {};
    //   if (query.email) {
    //     query.buyer_email = email
    //   }
    //   const cursor = bidCollection.find(query);
    //   const result = await cursor.toArray();
    //   res.send(result);
    // });

    // find one --
    app.get("/bids/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: id };
      const result = await bidCollection.findOne(query);
      res.send(result);
    });

    // get by bidId --
    app.get("/bids/product-by-bid/:productId", async (req, res) => {
      const productId = req.params.productId;
      const query = { product: productId };
      const cursor = bidCollection.find(query).sort({ bid_price: -1 });
      const result = await cursor.toArray();
      res.send(result);
    });

    // bid delete --
    app.delete("/bids/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await bidCollection.deleteOne(query);
      res.send(result);
    });

    // User API ------------------------------------------------------

    app.post("/users", async (req, res) => {
      const newUser = req.body;
      const email = req.body.email;
      const query = { email: email };
      const existingEmail = await userCollection.findOne(query);
      if (existingEmail) {
        res.send({ message: "user already exist" });
      } else {
        const result = await userCollection.insertOne(newUser);
        res.send(result);
      }
    });

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Success");
});

app.listen(port, () => {
  console.log("port:", port);
});
