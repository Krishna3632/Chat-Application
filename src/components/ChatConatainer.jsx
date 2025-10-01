import React, { useEffect, useRef, useState } from 'react'
import assets, { messagesDummyData } from '../assets/assets'
import { formatMessageTime } from '../lib/utils'
import { useContext } from 'react'
import { ChatContext } from '../../context/ChatContext'
import { AuthContext } from '../../context/AuthContext'

import toast from 'react-hot-toast'

const ChatConatainer = () => {

  const { messages, selectedUser, setSelectedUser, sendMessage, getMessages, deleteChat }= useContext(ChatContext);
  const { authUser, onlineUsers }= useContext(AuthContext)

  const scrollEnd= useRef()
  const [input, setInput] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const handleSendMessage = async (e)=>{
    e.preventDefault();
    if(input.trim() === "") return null;
    await sendMessage({text: input.trim()});
    setInput("")

  }

  
  const handleSendImage =async (e)=>{
    const file = e.target.files[0];
    if(!file){
      return;
    }
    if(!file.type.startsWith("image/")){
      toast.error("Please select an image file (PNG, JPG, JPEG)");
      e.target.value = "";
      return;
    }
    if(file.size > 5 * 1024 * 1024){
      toast.error("Image size should be less than 5MB");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload= async ()=>{
      await sendMessage({image: reader.result})
      e.target.value = ""
    }
    reader.readAsDataURL(file)
  }
  
  const handleDeleteChat = async () => {
    const success = await deleteChat(selectedUser._id);
    if (success) {
      setShowDeleteConfirm(false);
      setSelectedUser(null);
    }
  }

  useEffect(()=>{
    if(selectedUser){
      getMessages(selectedUser._id)
    }
  },[selectedUser])

  useEffect(()=>{
    if(scrollEnd.current && messages){
      scrollEnd.current.scrollIntoView({behavior:"smooth"})
    }
  },[messages])
  
  return selectedUser? (
    <div className='h-full overflow-scroll relative backdrop-blur-lg' >
      {/*------------header---------- */}
      <div className='flex items-center gap-3 py-3 mx-4 border-b border-stone-500' >
        <img src={selectedUser?.profilePic || assets.avatar_icon} alt="" className='w-8 rounded-full'/>
        <p className='flex-1 text-lg text-white flex items-center gap-2' >{selectedUser?.fullName || selectedUser?.email || 'User'}
          {onlineUsers.includes(selectedUser._id) && <span className='w-2 h-2 rounded-full bg-green-500'></span>}
          
        </p>
        <img onClick={()=>setSelectedUser(null)} src={assets.arrow_icon} alt="" className='md:hidden max-w-7 cursor-pointer' />
        <button 
          onClick={()=> setShowDeleteConfirm(true)} 
          className='text-red-400 hover:text-red-300 text-xs px-2 py-1 hover:bg-red-500/10 rounded transition-colors'
          title='Delete chat'
        >
          🗑️
        </button>
        <img src={assets.help_icon} alt="" className='max-md:hidden max-w-5' />
      </div>
      
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className='absolute inset-0 bg-black/70 flex items-center justify-center z-50 p-4'>
          <div className='bg-[#282142] border border-gray-600 rounded-lg p-6 max-w-sm w-full'>
            <h3 className='text-lg font-medium mb-2 text-white'>Delete Chat?</h3>
            <p className='text-gray-400 text-sm mb-6'>
              This will permanently delete all messages with {selectedUser?.fullName || 'this user'}. This action cannot be undone.
            </p>
            <div className='flex gap-3'>
              <button 
                onClick={()=> setShowDeleteConfirm(false)}
                className='flex-1 bg-gray-700 hover:bg-gray-600 py-2 px-4 rounded-lg text-sm transition-colors text-white'
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteChat}
                className='flex-1 bg-red-500 hover:bg-red-600 py-2 px-4 rounded-lg text-sm transition-colors text-white'
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/*---------chat area-------- */}
      <div className='flex flex-col h-[calc(100%-120px)] overflow-y-scroll p-3 pb-6'>
        {messages && messages.length > 0 ? messages.map((msg, index)=>{
          const isMyMessage = msg.senderId?._id === authUser._id || msg.senderId === authUser._id;
          return (
          <div key={index} className={`flex items-end gap-2 ${isMyMessage ? 'justify-end' : 'justify-start'}`}>
            {msg.image ? (
              <img src={msg.image} alt="" className='max-w-[230px] border border-gray-700 rounded-lg overflow-hidden mb-8 cursor-pointer' onClick={()=>window.open(msg.image)}/>
            ):(
              <p className={`p-2 max-w-[200px] md:text-sm font-light rounded-lg mb-8 break-words bg-violet-500/30 text-white ${isMyMessage ? 'rounded-br-none' : 'rounded-bl-none'}`}>{msg.text}</p>
            )}
            <div className='text-center text-xs'>
              <img src={isMyMessage ? (authUser?.profilePic || assets.avatar_icon) : (selectedUser?.profilePic || assets.avatar_icon)} alt="" className='w-7 rounded-full' />
              <p className='text-gray-500' >{formatMessageTime( msg.createdAt)}</p>

            </div> 

          </div>
        )}) : (
          <div className='flex flex-col items-center justify-center h-full text-gray-400'>
            <p>No messages yet</p>
            <p className='text-sm'>Send a message to start the conversation</p>
          </div>
        )}
        <div ref={scrollEnd}>

        </div>
      </div>
      {/*----bottom area------*/}
      <div className='absolute bottom-0 left-0 right-0 flex items-center gap-3 p-3'>
        <div className='flex-1 flex items-center bg-gray-100/12 px-3 rounded-full'>
          <input onChange={(e)=>
            setInput(e.target.value)
          } value={input} onKeyDown={(e)=>e.key ==="Enter" && !e.shiftKey ? handleSendMessage(e) : null } type="text" placeholder="Send a message" className='flex-1 text-sm p-3 border-none rounded-lg outline-none text-white placeholder-gray-400 bg-transparent' />
          <input onChange={handleSendImage} type="file" id='image' accept='image/png, image/jpeg, image/jpg' hidden/>
          <label htmlFor="image">
            <img src={assets.gallery_icon} alt="" className='w-5 mr-2 cursor-pointer'/>
          </label>
         </div>
         <img onClick={handleSendMessage} src={assets.send_button} alt="" className='w-7 cursor-pointer' />

      </div>

    </div>
  ):(
    <div className='flex flex-col items-center justify-center gap-2 text-gray-500 bg-white/10 max-md:hidden'>
      <img src={assets.logo_icon} className='max-w-16' alt=""/>
      <p className='text-lg font-medium text-white' >Chat anytime, anywhere</p>

    </div>
  )
}

export default ChatConatainer
