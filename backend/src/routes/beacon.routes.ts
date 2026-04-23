import { Router } from 'express';
import { beaconController } from '../controllers/beacon.controller';
import { beaconRateLimiter } from '../middleware/security.middleware';

const router = Router();

router.get('/e/:tokenId', beaconRateLimiter, beaconController.endpoint.bind(beaconController));
router.post('/e/:tokenId', beaconRateLimiter, beaconController.endpoint.bind(beaconController));

router.get('/r/:tokenId', beaconRateLimiter, beaconController.link.bind(beaconController));
router.get('/go/:tokenId', beaconRateLimiter, beaconController.link.bind(beaconController));

router.get('/dl/:tokenId/:fileType', beaconRateLimiter, beaconController.downloadFile.bind(beaconController));

router.get('/link/:tokenId', beaconRateLimiter, beaconController.link.bind(beaconController));
router.get('/ping/:tokenId', beaconRateLimiter, beaconController.ping.bind(beaconController));
router.post('/ping/:tokenId', beaconRateLimiter, beaconController.ping.bind(beaconController));

export default router;