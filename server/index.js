import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import mongoose from "mongoose";
import { Contact } from "./models/Contact.js";


mongoose.connect("mongodb://127.0.0.1:27017/contactsDB")
  .then(() => console.log("MongoDB Connected (Local)"))
  .catch((err) => console.error(" MongoDB Error:", err));



const typeDefs = `#graphql
  type Contact {
    id: ID!
    name: String!
    email: String!
    phone: String!
  }

  type Query {
    getContacts: [Contact]
  }

  type Mutation {
    addContact(name: String!, email: String!, phone: String!): Contact
    updateContact(id: ID!, name: String!, email: String!, phone: String!): Contact
    deleteContact(id: ID!): String
  }
`;


const resolvers = {
  Query: {
    getContacts: async () => await Contact.find(),
  },

  Mutation: {
    addContact: async (_, args) => {
      const { name, email, phone } = args;

      if (!name || !email || !phone) {
        throw new Error("All fields are required");
      }

      const exists = await Contact.findOne({ email });
      if (exists) {
        throw new Error("Email already exists");
      }

      const contact = new Contact({ name, email, phone });
      return await contact.save();
    },

    updateContact: async (_, { id, name, email, phone }) => {
      if (!name || !email || !phone) {
        throw new Error("All fields are required");
      }

      return await Contact.findByIdAndUpdate(
        id,
        { name, email, phone },
        { new: true, runValidators: true }
      );
    },

    deleteContact: async (_, { id }) => {
      await Contact.findByIdAndDelete(id);
      return "Contact deleted";
    },
  },
};


const server = new ApolloServer({ typeDefs, resolvers });

const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
});

console.log(`🚀 Server running at ${url}`);
