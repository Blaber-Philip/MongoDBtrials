require('dotenv').config();


const connectDB = require('./database/connector.js');
const express = require('express');
const app = express();
const logRequest = require('./middleware/logger.js');
const joi = require('joi');
const validateTodo = require('./middleware/validator.js');
const Todo = require('./models/todo.models.js');
const errorhandler = require('./middleware/errorHandler.js');
const patchValidator = require('./middleware/validatorForPatch.js')

app.use(express.json()); // Parse JSON bodies

connectDB(); // Connect to MongoDB

app.use(logRequest);


//let todos = [
 // { id: 1, task: 'Learn Node.js', completed: false },
  //{ id: 2, task: 'Build CRUD API', completed: false },
//];

// GET All – Read
app.get('/todos', async(req, res, next) => {

  const todos = await Todo.find({})
  res.status(200).json(todos); // Send array as JSON
});

app.get('/todos/completed', async (req, res, next) => {
  try {
     const completed = await Todo.find({ completed: true });
  res.json(completed); // Custom Read!
  } catch (error) {
    next(error);
  }
 
});

//GET todo by ID
app.get('/todos/:id', async (req, res, next) =>{
  try{
  
  const todo = await Todo.findById(req.params.id);

  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }
  res.status(200).json(todo);
  } catch (err) {
    next(err);
  }
}); // Optional: Get single by ID


// POST New – Create
app.post('/todos', validateTodo, async (req, res, next) => {
  const { task, completed } = req.body;
  const newTodo = new Todo ({
     task,
    completed 
  });

  await newTodo.save();
  try {
  res.status(201).json(newTodo); // Echo back
  } catch (error) {
    next(error);
  }
}); 

// PATCH Update – Partial
app.patch('/todos/:id', async (req, res, next) => {
  try{

    const todo = await Todo.findByIdAndUpdate(req.params.id, req.body, {
      new: true 
    })

    if (!todo) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    res.status(200).json(todo);
  } catch (error) {
    next(error);
  }
});

// DELETE Remove
app.delete('/todos/:id', async (req, res, next) => {
  try {
     
     const todo = await Todo.findByIdAndDelete(req.params.id);

     if (!todo) {
      return res.status(404).json({ error: 'Todo not found' });
     }

     res.status(200).json({ message: `Todo ${todo.params.id} deleted` });

  } catch (error) {
    next(error);
  }
 
  
});

app.use(errorhandler);

const PORT = process.env.PORT;
app.listen(PORT, () => console.log(`Server on port ${PORT}`));
