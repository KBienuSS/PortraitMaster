const Photo = require('../models/photo.model');
const Voter = require('../models/voter.model');

/****** SUBMIT PHOTO ********/

exports.add = async (req, res) => {

  try {
    const { title, author, email } = req.fields;
    const file = req.files.file;

    if(title && author && email && file) { // if fields are not empty...

      const fileName = file.path.split('/').slice(-1)[0];
      const fileExt = fileName.split('.').slice(-1)[0].toLowerCase();
      const allowedExts = ['gif', 'jpg', 'png'];

      if(!allowedExts.includes(fileExt)) {
        throw new Error('Wrong input!');
      }

      if(fileName.length > 25){
        throw new Error('Name of file is too long!');
      }

      if(author.length > 50){
        throw new Error('Name of author is too long!');
      }

      if(title.length > 25){
        throw new Error('Title is too long!');
      }

      const titleRegex = /^[a-zA-Z0-9 .,!?'-]+$/;
      if(!titleRegex.test(title)){
        throw new Error('Wrong input!');
      }

      const authorRegex = /^[a-zA-Z ]+$/;
      if(!authorRegex.test(author)){
        throw new Error('Wrong input!');
      }

      const emailRegex = /^[\w.]+@[\w.]+$/;
      if(!emailRegex.test(email)){
        throw new Error('Wrong input!');
      }

      const newPhoto = new Photo({ title, author, email, src: fileName, votes: 0 });
      await newPhoto.save(); // ...save new photo in DB
      res.json(newPhoto);

    } else {
      throw new Error('Wrong input!');
    }

  } catch(err) {
    res.status(500).json(err);
  }

};

/****** LOAD ALL PHOTOS ********/

exports.loadAll = async (req, res) => {

  try {
    res.json(await Photo.find());
  } catch(err) {
    res.status(500).json(err);
  }

};

/****** VOTE FOR PHOTO ********/

exports.vote = async (req, res) => {

  try {
    const photoToUpdate = await Photo.findOne({ _id: req.params.id });
    if(!photoToUpdate) return res.status(404).json({ message: 'Not found' });

    const userIp = req.ip;
    const photoId = req.params.id;
    const voter = await Voter.findOne({ user: userIp });

    if(!voter) {
      await new Voter({ user: userIp, votes: [photoId] }).save();
      photoToUpdate.votes++;
      await photoToUpdate.save();
      res.send({ message: 'OK' });

    } else {
      if(voter.votes.includes(photoId)) {
        res.status(500).json({ message: 'Already voted for this photo' });
      } else {
        voter.votes.push(photoId);
        await voter.save();
        photoToUpdate.votes++;
        await photoToUpdate.save();
        res.send({ message: 'OK' });
      }
    }

  } catch(err) {
    res.status(500).json(err);
  }

};
