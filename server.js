import express from 'express';
import { ObjectId } from 'mongodb';
import { database } from './db.js';
import cors from 'cors';
import { createProfileImageBinary, ProfileImageError, serializeProfileImage } from './profile-image.js';

const APP = express();
APP.use(express.json());
APP.use(cors('http://localhost:3000'));

// List users
APP.get('/users', async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { active: true };
    const users = await database.collection('users').find(filter).toArray();
    res.json(users.map(serializeProfileImage));
  } catch (error) {
    console.error('Failed to fetch users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});


// Create a new user
APP.post('/users', async (req, res) => {

  try{
    const {profileImage, profileImageContentType, ...userData} = req.body;
    const newUser = { active: true, ...userData };

    if (profileImage !== undefined && profileImage !== null && profileImage !== '') {
      const { binary, contentType } = createProfileImageBinary(profileImage, profileImageContentType);
      newUser.profileImage = binary;
      newUser.profileImageContentType = contentType;
    } else if (profileImageContentType !== undefined) {
      throw new ProfileImageError('profileImageContentType requires profileImage');
    }

    const result = await database.collection('users').insertOne(newUser);
    res.status(201).json({ message: 'User created successfully', userId: result.insertedId });
  } catch (error) {
    if (error instanceof ProfileImageError) {
      return res.status(400).json({ error: error.message });
    }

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
    const {profileImage, profileImageContentType, ...updateData} = req.body;
    const unsetData = {};

    if (profileImage !== undefined) {
      if (profileImage === null || profileImage === '') {
        unsetData.profileImage = '';
        unsetData.profileImageContentType = '';
      } else {
        const { binary, contentType } = createProfileImageBinary(profileImage,profileImageContentType,);
        updateData.profileImage = binary;
        updateData.profileImageContentType = contentType;
      }
    } else if (profileImageContentType !== undefined) {
      throw new ProfileImageError('profileImageContentType requires profileImage');
    }

    const update = {};
    if (Object.keys(updateData).length > 0){
      update.$set = updateData;
    } if (Object.keys(unsetData).length > 0){
      update.$unset = unsetData;
    } if (Object.keys(update).length === 0){
      return res.json({ message: 'User updated successfully' });
    }

    await database.collection('users').updateOne({ _id: new ObjectId(userId) }, update );
    res.json({ message: 'User updated successfully' });
  }catch (error){
    if (error instanceof ProfileImageError) {
      return res.status(400).json({ error: error.message });
    }

    console.error('Failed to update user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

const PORT = 3000;
APP.listen(PORT);