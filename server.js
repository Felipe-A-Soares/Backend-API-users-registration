import express from 'express';
import { ObjectId } from 'mongodb';
import { database } from './db.js';
import cors from 'cors';

const APP = express();
APP.use(express.json());
APP.use(cors('http://localhost:3000'));

// List users
APP.get('/users', async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { active: true };
    const users = await database.collection('users').find(filter).toArray();
    res.json(users);
  } catch (error) {
    console.error('Failed to fetch users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});


// Create a new user
APP.post('/users', async (req, res) => {

  console.log('Received request to create user:', req.body);
  
  try{
    const newUser = { active: true, ...req.body };
    const result = await database.collection('users').insertOne(newUser);
    res.status(201).json({ message: 'User created successfully', userId: result.insertedId });
  } catch (error) {
    console.error('Failed to create user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Delete a user by ID
APP.delete('/users/:id', async (req, res) => {

  try{
    const userId = req.params.id;
    await database.collection('users').deleteOne({ _id: new ObjectId(userId) });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Failed to delete user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Update a user by ID
APP.patch('/users/:id', async (req, res) => {
  try {
    const userId = req.params.id;
    const updateData = req.body;

    await database.collection('users').updateOne({ _id: new ObjectId(userId) }, { $set: updateData });
    res.json({ message: 'User updated successfully' });
  } catch (error) {
    console.error('Failed to update user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

const PORT = 3000;
APP.listen(PORT);