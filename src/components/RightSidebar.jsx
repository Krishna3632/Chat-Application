import React, { useContext, useEffect, useState } from 'react'
import assets, { imagesDummyData } from '../assets/assets'
import { ChatContext } from '../../context/ChatContext'
import { AuthContext } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const RightSidebar = () => {
  const {selectedUser, messages, deleteChat, setSelectedUser} = useContext(ChatContext)
  const {logout , onlineUsers} = useContext(AuthContext)
  const [msgImages, setMsgImages] = useState([])
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)


  useEffect(()=>{
    setMsgImages(
      messages.filter(msg => msg.image).map(msg => msg.image)
    )
  },[messages])

  const handleDeleteChat = async () => {
    const success = await deleteChat(selectedUser._id);
    if (success) {
      setShowDeleteConfirm(false);
      setSelectedUser(null);
    }
  }

  return  selectedUser &&(
    <div className={`bg-[#8185B2]/10 text-white w-full relative overflow-y-scroll ${selectedUser?"max-md:hidden" : ""}`}>

      <div className="pt-16 flex flex-col items-center gap-2 text-xs font-light mx-auto">
        <img src={selectedUser?.profilePic || assets.avatar_icon} alt="" className='w-20 aspect-[1/1] rounded-full' />
        <h1 className='px-10 text-xl font-medium mx-auto flex items-center gap-2'>
          {onlineUsers.includes(selectedUser._id) && <p className='w-2 h-2 rounded-full bg-green-500' ></p>} 
          {selectedUser?.fullName || selectedUser?.email || 'User'}</h1>
          <p className='px-10 mx-auto text-gray-400' >{selectedUser?.bio || 'No bio available'}</p>

      </div>
      <hr className='border-[#ffffff50] my-4' />
      
      {/* Delete Chat Section */}
      <div className='px-5 mb-4'>
        <button 
          onClick={()=> setShowDeleteConfirm(true)} 
          className='w-full bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-400 py-2 px-4 rounded-lg text-sm transition-colors duration-200'
        >
          Delete Chat
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className='absolute inset-0 bg-black/70 flex items-center justify-center z-50 p-4'>
          <div className='bg-[#282142] border border-gray-600 rounded-lg p-6 max-w-sm w-full'>
            <h3 className='text-lg font-medium mb-2'>Delete Chat?</h3>
            <p className='text-gray-400 text-sm mb-6'>
              This will permanently delete all messages with {selectedUser?.fullName || 'this user'}. This action cannot be undone.
            </p>
            <div className='flex gap-3'>
              <button 
                onClick={()=> setShowDeleteConfirm(false)}
                className='flex-1 bg-gray-700 hover:bg-gray-600 py-2 px-4 rounded-lg text-sm transition-colors'
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteChat}
                className='flex-1 bg-red-500 hover:bg-red-600 py-2 px-4 rounded-lg text-sm transition-colors'
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <hr className='border-[#ffffff50] my-4' />
      <div className='px-5 text-xs'>
        <p>Media</p>
        <div className='mt-2 max-h-[200px] overflow-y-scroll grid grid-cols-2 gap-4 opacity-80' >
          {msgImages.map((url,index)=>(
            <div key={index} onClick={()=>window.open(url) } className='cursor-pointer rounded'>
              <img src={url} alt="" className='h-full rounded-md'/>

            </div>
          ))}
        </div>
      </div>
      <button  onClick={()=> logout()} className='absolute bottom-5 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-400 to-violet-600 text-white border-none text-sm font-light py-2 px-20 rounded-full cursor-pointer' >Logout</button>
    </div>
  )
}

export default RightSidebar
