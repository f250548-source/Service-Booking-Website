import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export const generateToken=async(id)=>{
    return jwt.sign(
        {id},
        process.env.JWT_SECRET,
        {expiresIn:'7d'}
    )
}

export const userRegister = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                data: null,
                token: null,
                success: false,
                message: 'Name, email, and password are required'
            });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                data: null,
                token: null,
                success: false,
                message: 'An account with this email already exists'
            });
        }

        // HARDCODED: Public registration always creates customer accounts
        // Any role sent from client-side is ignored for security
        const user = await User.create({ name, email, password, role: 'customer' });

        return res.status(201).json({
            data: user,
            token: null,
            success: true,
            message: 'Account created successfully'
        });
    } catch (error) {
        next(error);
    }
};

export const createStaff = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        // #region agent log
        fetch('http://127.0.0.1:7706/ingest/da5805c6-98b7-4a77-b8f6-239a092ae377',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26f6df'},body:JSON.stringify({sessionId:'26f6df',location:'authController.js:createStaff',message:'createStaff called',data:{role,requesterRole:req.user?.role,hasEmail:!!email},timestamp:Date.now(),hypothesisId:'H2'})}).catch(()=>{});
        // #endregion

        // Only allow manager or employee roles for staff creation
        if (!['manager', 'employee'].includes(role)) {
            return res.status(400).json({
                data: null,
                token: null,
                success: false,
                message: 'Invalid role. Staff can only be assigned as manager or employee.'
            });
        }

        if (!name || !email || !password) {
            return res.status(400).json({
                data: null,
                token: null,
                success: false,
                message: 'Name, email, and password are required'
            });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            // #region agent log
            fetch('http://127.0.0.1:7706/ingest/da5805c6-98b7-4a77-b8f6-239a092ae377',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26f6df'},body:JSON.stringify({sessionId:'26f6df',location:'authController.js:createStaff',message:'duplicate email rejected',data:{statusCode:400},timestamp:Date.now(),hypothesisId:'H1'})}).catch(()=>{});
            // #endregion
            return res.status(400).json({
                data: null,
                token: null,
                success: false,
                message: 'An account with this email already exists'
            });
        }

        const user = await User.create({ name, email, password, role });

        return res.status(201).json({
            data: user,
            token: null,
            success: true,
            message: 'Staff account created successfully'
        });
    } catch (error) {
        // #region agent log
        fetch('http://127.0.0.1:7706/ingest/da5805c6-98b7-4a77-b8f6-239a092ae377',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26f6df'},body:JSON.stringify({sessionId:'26f6df',location:'authController.js:createStaff',message:'createStaff catch',data:{errorName:error?.name,errorCode:error?.code,errorMessage:error?.message},timestamp:Date.now(),hypothesisId:'H3'})}).catch(()=>{});
        // #endregion
        next(error);
    }
};

export const userLogin=async(req,res,next)=>{
    try{
        const {email,password}=req.body;

        if(!email||!password){
            return res.status(400).json({
                token:null,
                data:null,
                success:false,
                message:"Email or Password missing"
            })
        }
        const user=await User.findOne({email});
        if(user && (await user.comparePassword(password))){
            const token=await generateToken(user._id);
            return res.status(200).json({
                data:user,
                token:token,
                message:null,
                success:true
            })
        }
        else{
            return res.status(400).json({
                data:null,
                token:null,
                message:"Email or password dont match",
                success:false
            })
        }
    }
    catch(error){
        next(error);
    }
}

export const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find({}).select('-password');
        const plainUsers = users.map(user => user.toObject());
        return res.status(200).json({
            data: plainUsers,
            success: true,
            message: null
        });
    } catch (error) {
        next(error);
    }
};

