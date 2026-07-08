import { appendFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import Service from '../models/Service.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEBUG_LOG = join(__dirname, '..', '..', 'debug-46e419.log');
const agentLog = (payload) => {
  try {
    appendFileSync(DEBUG_LOG, `${JSON.stringify({ sessionId: '46e419', timestamp: Date.now(), ...payload })}\n`);
  } catch (_) { /* ignore */ }
};

export const getService = async (req, res, next) => {
  try {
    // .lean() returns plain objects — avoids edge-case circular refs if driver internals attach to documents
    const service = await Service.find({ isActive: true }).lean();
    res.status(200).json({
        data: service,
        success: true,
        length: service.length
    });
  } catch (error) {
    next(error); 
  }
};

export const createService = async (req, res, next) => {
  try {
    const {name,description,duration,price}=req.body;
    if(!name||!duration||!price){
       return  res.status(400).json({
            success:false,
            data:null,
            message:"Name, duration, and price are required"
        })
    }
    const newService=await Service.create({
        name,
        description: description || '',
        duration,
        price,
        isActive:true
    })
    res.status(201).json({
        success:true,
        data:newService,
        message:'Service created successfully'
    })
  } catch (error) {
    next(error);
  }
};

export const getServiceById=async(req,res,next)=>{
    try{
    const {id}=req.params;
    const services=await Service.findById(id);
    if(services===null){
        return res.status(400).json({
            success:false,
            data:null,
            message:"No service by this ID"
        })
    }
    else{

     return res.status(200).json({
            success:true,
            data:services,
            message:null
        })
    }  
    }
    catch(error){
        next(error)
    }
}

export const updateService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, duration, price, isActive } = req.body;
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Service ID is required',
        data: null
      });
    }
    
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Service ID format',
        data: null
      });
    }
    if (!name || !description || !duration || !price) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, description, duration, and price',
        data: null
      });
    }
    
    if (isNaN(price) || price < 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be a positive number',
        data: null
      });
    }
    
    const service = await Service.findByIdAndUpdate(
      id,
      { name, description, duration, price, isActive },
      { new: true, runValidators: true }
    );
    
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found',
        data: null
      });
    }
    res.status(200).json({
      success: true,
      message: 'Service updated successfully',
      data: service
    });
  } catch (error) {
    next(error);
  }
};

export const deleteService = async (req, res, next) => {
    try {
        const { id } = req.params;

        // #region agent log
        agentLog({ location: 'serviceController.js:deleteService:entry', message: 'DELETE service requested', data: { id }, hypothesisId: 'H1', runId: 'user-repro' });
        // #endregion

        if (!id?.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ success: false, message: 'Invalid Service ID format' });
        }

        const service = await Service.findByIdAndDelete(id);
        if (!service) {
            // #region agent log
            agentLog({ location: 'serviceController.js:deleteService:notFound', message: 'Service not found', data: { id }, hypothesisId: 'H5', runId: 'user-repro' });
            // #endregion
            return res.status(404).json({ success: false, message: 'Service not found.' });
        }

        // Explicit flat payload only — never return raw Mongoose/MongoDB driver objects (MongoClient has circular refs)
        const payload = {
            success: true,
            message: 'Service deleted successfully',
            deletedServiceId: id,
        };

        // #region agent log
        agentLog({ location: 'serviceController.js:deleteService:success', message: 'Sending clean delete response', data: { payloadKeys: Object.keys(payload) }, hypothesisId: 'H1', runId: 'user-repro' });
        // #endregion

        return res.status(200).json(payload);
    } catch (error) {
        // #region agent log
        agentLog({ location: 'serviceController.js:deleteService:error', message: 'Delete failed', data: { errorName: error?.name, errorMessage: error?.message }, hypothesisId: 'H2', runId: 'user-repro' });
        // #endregion
        // Only return error.message — never res.json(error); driver errors embed MongoClient/sessionPool circular refs
        return res.status(500).json({ success: false, message: error.message || 'Failed to delete service' });
    }
};
