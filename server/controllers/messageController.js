import Message from "../models/message.models.js";
import User from "../models/user.models.js";
import cloudinary from "../lib/cloudinary.js";
import { io, userSocketMap } from "../server.js";


//Get all users except the logged in user
export const getUserForSidebar = async(req, res)=>{
    try{
        const userId = req.user._id;
        const filteredUsers = await User.find({_id:{$ne: userId}}).select("-password");
        
        //count number of messages not seen
        const unseenMessages = {}
        const promises = filteredUsers.map(async (user)=>{
            const messages = await Message.find({senderId: user._id, receiverId: userId, seen:false});
            if(messages.length>0){
                unseenMessages[user._id]=messages.length;
            }
        });
        await Promise.all(promises);
        res.json({success:true, users:filteredUsers, unseenMessages})
    }
    catch(error){

        console.log(error.message);
        res.json({success:false, message:error.message})
    }
}

//Get all messages for selected user
export const getMessage= async(req,res)=>{
    try{

        const {id: selectedUserId} = req.params;
        const myId = req.user._id;
        const messages = await Message.find({
            $or:[{
                senderId:myId,
                receiverId: selectedUserId
            },
            {
                senderId:selectedUserId,
                receiverId: myId
            },
        ]
        }).populate("senderId", "-password").populate("receiverId", "-password").sort({createdAt: 1})
        await Message.updateMany({senderId: selectedUserId, receiverId:myId},
        {seen:true}
        );
        res.json({success:true ,messages })
    }
    catch(error){
        console.log(error.message);
        res.json({success:false, message:error.message})
    }
}

//Delete all messages between two users
export const deleteMessages = async (req,res)=>{
    try{
        const {id: otherUserId} = req.params;
        const myId = req.user._id;
        
        const result = await Message.deleteMany({
            $or:[{
                senderId:myId,
                receiverId: otherUserId
            },
            {
                senderId:otherUserId,
                receiverId: myId
            }]
        });
        
        res.json({success:true, message:"Chat deleted successfully", deletedCount: result.deletedCount})
    }
    catch(error){
        console.log(error.message);
        res.json({success:false, message:error.message})
    }
}


//api to mark message as seen using message id
export const markMessageAsSeen = async (req,res)=>{
    try{
        const{ id } = req.params;
        await Message.findByIdAndUpdate(id, {seen:true})
        res.json({success: true})
    }
    catch(error){
        console.log(error.message);
        res.json({success:false, message:error.message})

    }
}

//send message to selected user
export const sendMessage = async (req,res)=>{
    try{
        const {text, image}=req.body;
        const receiverId = req.params.id;
        const senderId = req.user._id;
        
        if(!text && !image){
            return res.json({success:false, message:"Message cannot be empty"});
        }

        let imageUrl;
        if(image){
            const uploadResponse = await cloudinary.uploader.upload(image)
            imageUrl= uploadResponse.secure_url;
        }
        const newMessage=await Message.create({
            senderId,
            receiverId,
            text,
            image:imageUrl
        })
        
        const populatedMessage = await Message.findById(newMessage._id)
            .populate("senderId", "-password")
            .populate("receiverId", "-password");
        
        //Emit the new message to the receiver's socket
        const receiverSocketId = userSocketMap[receiverId];
        if (receiverSocketId){
            io.to(receiverSocketId).emit("newMessage", populatedMessage)
        }

        res.json({success:true, newMessage: populatedMessage });

    }
    catch(error){
        console.log(error.message);
        res.json({success:false, message:error.message})
    }
}