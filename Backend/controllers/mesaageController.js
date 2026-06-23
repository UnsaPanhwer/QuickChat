import Message from "../models/Message.js";
import User from "../models/User.js"
import cloudinary from "../lib/cloudinary.js";
import { io , userSocketMap } from "../server.js";

//Get all users except logged in user
// export const getUsersForSidebar = async (req, res) => {
//  try {
//     const userId = req.user._id
// const filteredUsers = await User.find({_id:{$ne: userId}}).select('-password');

// // Count nmbr of unseen msgs
// const unseenMessages = {}
// const promises = filteredUsers.map(async(user)=>{
//     const messages = await Message.find({senderId: user._id, receiverId: userId,
//         seen: false});
//         // if(messages.length > 0){
//             unseenMessages[user._id]= messages.length;
//         // }
// })
// await Promise.all(promises);
// res.json({success: true, users: filteredUsers,unseenMessages})

//  } catch (error) {
//     res.json({success: false, message: error.message})
//  }
// }

export const getUsersForSidebar = async (req, res) => {
  try {
    const userId = req.user._id;

    const filteredUsers = await User.find({ _id: { $ne: userId } })
      .select("-password");

    // 🔥 STEP 1: get ALL unseen messages in ONE query
    const unseen = await Message.find({
      receiverId: userId,
      seen: false
    });

    // 🔥 STEP 2: group them by senderId
    const unseenMessages = {};

    unseen.forEach((msg) => {
      unseenMessages[msg.senderId] =
        (unseenMessages[msg.senderId] || 0) + 1;
    });

    res.json({
      success: true,
      users: filteredUsers,
      unseenMessages
    });

  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};


//Get all messages for selected user
export const getMessaages = async (req, res) => {
try {
    const {id: selectedUserId} = req.params;
    const myId = req.user._id;

    const messages = await Message.find({
        $or: [
            {senderId : myId, receiverId: selectedUserId}, 
            {senderId : selectedUserId, receiverId: myId}, 
        ]
    })
    await Message.updateMany({senderId: selectedUserId, receiverId: myId},
        {seen: true});
        res.json({success:true, messages})
} catch (error) {
     console.log(error.message);
    res.json({success: false, message: error.message})
}
}

//api to mark messages as seen using message id
export const markMessageAsSeen = async (req, res) => {
try {
    const {id} = req.params;
    await Message.findByIdAndUpdate(id,{seen: true})
     res.json({success: true})
} catch (error) {
     console.log(error.message);
    res.json({success: false, message: error.message})
}
}

//Send message to selected user

export const sendMessage = async (req, res) => {
    try {
        const {text,image} = req.body;
        const receiverId = req.params.id;
        const senderId = req.user._id;
let imageUrl;
if (image){
    const uploadResponse = await cloudinary.uploader.upload(image)
    imageUrl = uploadResponse.secure_url;
}

const newMsg = await Message.create({
    senderId,
    receiverId,
    text,
    image: imageUrl
})

// Emit the new message to the receiver's sockett
const receiverSocketId = userSocketMap[receiverId];
if (receiverSocketId){
    io.to(receiverSocketId).emit("newMessage", newMsg)
}

res.json({success: true, newMessage: newMsg });

    } catch (error) {
         console.log(error.message);
    res.json({success: false, message: error.message})
    }
}