
 const Handler=(err,req,res,next)=>{
    console.error("Error !!! :",err.message);
    const statusCode=err.statusCode||500;
    res.status(statusCode).json({
        data: null,
        token: null,
        success: false,
        message: err.message || "An unexpected server error occurred."
    })
}
export default Handler;