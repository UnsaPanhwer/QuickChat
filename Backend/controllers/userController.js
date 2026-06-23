import { generateToken } from "../lib/utils.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import cloudinary from "../lib/cloudinary.js"

//signup a new user
export const signup = async (req,resp)=>{
const{fullName,email,password,bio}= req.body;
try {
    if(!fullName || !email || !password || !bio){
        return resp.json({success: false, message: "Missing details"})
    }
    const  user = await User.findOne({email})
if(user){
    return resp.json({success: false, message:"Acount already exists"})
}
    
const salt = await bcrypt.genSalt(10);
const hashedPassword = await bcrypt.hash(password, salt)

const newUser = await User.create({
    fullName, email, password: hashedPassword, bio
})
const token = generateToken(newUser._id)
resp.json({success:true, userData: newUser, token,
    message:"Account created successfully.."
})
} catch (error) {
    console.log(error.message);
    
 resp.json({success:false, 
    message:error.message
})   
}
}

//Controller to login a user

export const login = async (req, resp) => {
  try {
    const { email, password } = req.body;

    const userData = await User.findOne({ email });

    if (!userData) {
      return resp.json({ success: false, message: "User not found" });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      userData.password
    );

    if (!isPasswordCorrect) {
      return resp.json({ success: false, message: "Invalid credentials" });
    }

    const token = generateToken(userData._id);

    return resp.json({
      success: true,
      userData,
      token,
      message: "Login successfully.."
    });

  } catch (error) {
    console.log(error.message);
    return resp.json({ success: false, message: error.message });
  }
};

//Controller to check if user is authenticated

 export const checkAuth = (req,resp)=>{
    resp.json({success:true, user:req.user})
 }

//  Controller to update user profile details

  export const updateProfile = async (req,resp)=>{
    try {
        const {profilePic ,bio, fullName} = req.body

        const userId = req.user._id;
        let updateUser;

        if(!profilePic){
           updateUser = await User.findByIdAndUpdate(userId, {bio, fullName},{new:true})
        } else{
            const upload = await cloudinary.uploader.upload(profilePic);
            
            updateUser = await User.findByIdAndUpdate(userId,
                {profilePic: upload.secure_url, bio,fullName}, {new: true})
        }
        resp.json({success:true, user: updateUser})
    } catch (error) {
        console.log(error.message);
        
        resp.json({success:false , message: error.message})
    }
  }



//   export const updateProfile = async (req, res) => {
//   try {
//     const { profilePic, bio, fullName } = req.body;

//     const userId = req.user._id;

//     let updatedData = { bio, fullName };

//     if (profilePic && profilePic.startsWith("data:image")) {
//       console.log("Uploading to Cloudinary...");

//       const upload = await cloudinary.uploader.upload(profilePic, {
//         resource_type: "image",
//       });

//       updatedData.profilePic = upload.secure_url;
//     }

//     const updatedUser = await User.findByIdAndUpdate(
//       userId,
//       updatedData,
//       { new: true }
//     );

//     return res.json({
//       success: true,
//       user: updatedUser,
//     });

//   } catch (error) {
//     console.log("CLOUDINARY ERROR:", error);
//     return res.json({
//       success: false,
//       message: error.message,
//     });
//   }
// };




// //   export const updateProfile = async (req, res) => {
// //   try {
// //     const userId = req.user._id;

// //     const updatedUser = await User.findByIdAndUpdate(
// //       userId,
// //       {
// //         fullName: req.body.fullName,
// //         bio: req.body.bio,
// //         profilePic: req.body.profilePic, // 🔥 REQUIRED
// //       },
// //       { new: true }
// //     );

// //     res.json({
// //       success: true,
// //       user: updatedUser,
// //     });

// //   } catch (error) {
// //     res.json({ success: false, message: error.message });
// //   }
// // };